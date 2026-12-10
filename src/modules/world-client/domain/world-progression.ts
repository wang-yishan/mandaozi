import type { WorldPrototypeProgress } from "../types/progress";
import type { World, WorldRequirement, WorldStatus } from "../types/world";
import { resolveQuestStatus } from "./progress";

export interface RequirementResult {
  requirement: WorldRequirement;
  met: boolean;
  label: string;
  current?: number;
  total?: number;
}

function getWorld(worldId: string, worlds: World[]): World | undefined {
  return worlds.find((w) => w.id === worldId);
}

function getAllQuests(world: World) {
  return world.regions.flatMap((r) => r.locations.flatMap((l) => l.quests));
}

function getMainQuests(world: World) {
  return getAllQuests(world).filter((q) => q.type === "main");
}

export function isWorldCompletedByRequirements(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
): boolean {
  if (world.completionRequirements.length === 0) return false;
  return world.completionRequirements.every(
    (req) => evaluateRequirement(req, progress, worlds).met,
  );
}

export function evaluateRequirement(
  req: WorldRequirement,
  progress: WorldPrototypeProgress,
  worlds: World[],
): RequirementResult {
  const world = getWorld(req.worldId, worlds);
  if (!world) {
    return { requirement: req, met: false, label: "Unknown world requirement" };
  }

  if (req.type === "complete_world") {
    const storedCompleted = progress.worlds[world.id] === "completed";
    const derivedCompleted = isWorldCompletedByRequirements(
      world,
      progress,
      worlds,
    );
    const met = storedCompleted || derivedCompleted;
    return {
      requirement: req,
      met,
      label: `Complete ${world.name}`,
    };
  }

  if (req.type === "complete_main_quests") {
    const mains = getMainQuests(world);
    const total = mains.length;
    const current = mains.filter(
      (q) => resolveQuestStatus(q, progress) === "completed",
    ).length;
    // If world has no content yet, do not auto-complete.
    const met = total > 0 && current >= total;
    return {
      requirement: req,
      met,
      label: `Complete main quests in ${world.name}`,
      current,
      total,
    };
  }

  if (req.type === "complete_locations") {
    const locations = world.regions.flatMap((r) => r.locations);
    const target = req.locationIds?.length
      ? locations.filter((l) => req.locationIds?.includes(l.id))
      : locations;
    const total = target.length;
    const current = target.filter(
      (l) => (progress.locations[l.id] ?? l.status) === "completed",
    ).length;
    const met = total > 0 && current >= total;
    return {
      requirement: req,
      met,
      label: `Complete locations in ${world.name}`,
      current,
      total,
    };
  }

  if (req.type === "reach_exp") {
    const current = progress.expEarned;
    const total = req.exp;
    return {
      requirement: req,
      met: current >= total,
      label: `Reach ${total} EXP in ${world.name}`,
      current,
      total,
    };
  }

  return { requirement: req, met: false, label: "Unknown requirement" };
}

export function evaluateWorldUnlock(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
) {
  const requirements = world.unlockRequirements.map((req) =>
    evaluateRequirement(req, progress, worlds),
  );
  return {
    unlocked: requirements.every((r) => r.met),
    requirements,
  };
}

export function evaluateWorldCompletion(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
) {
  const requirements = world.completionRequirements.map((req) =>
    evaluateRequirement(req, progress, worlds),
  );
  // Empty content worlds should not auto-complete.
  const hasEvaluatableContent =
    world.completionRequirements.length > 0 &&
    requirements.some(
      (r) => (r.total ?? 0) > 0 || r.requirement.type === "complete_world",
    );
  return {
    completed: hasEvaluatableContent && requirements.every((r) => r.met),
    requirements,
  };
}

export function deriveWorldStatus(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
): WorldStatus {
  const unlock = evaluateWorldUnlock(world, progress, worlds);
  if (!unlock.unlocked) return "locked";

  const stored = progress.worlds[world.id];
  const completion = evaluateWorldCompletion(world, progress, worlds);
  if (completion.completed || stored === "completed") return "completed";
  if (stored === "in_progress") return "in_progress";
  if (stored === "available") return "available";

  // Fallback to mock status but never below available if unlocked.
  const fallback = world.status === "locked" ? "available" : world.status;
  return fallback;
}

export function getNextWorld(world: World, worlds: World[]) {
  return (
    worlds
      .slice()
      .sort((a, b) => a.order - b.order)
      .find((w) => w.order === world.order + 1) ?? null
  );
}

function withWorldStatuses(
  progress: WorldPrototypeProgress,
  worldStatuses: Record<string, WorldStatus>,
): WorldPrototypeProgress {
  return { ...progress, worlds: worldStatuses };
}

/**
 * Canonical progression effect: evaluate completion/unlock forward through the
 * world chain. Idempotent - only emits status changes when they differ.
 * Cascades so completing world N unlocks N+1, and so on.
 */
export function applyWorldProgression(
  worldId: string,
  progress: WorldPrototypeProgress,
  actions: {
    setWorldStatus: (id: string, status: WorldStatus) => void;
  },
  worlds: World[],
) {
  const ordered = worlds.slice().sort((a, b) => a.order - b.order);
  const startIdx = ordered.findIndex((w) => w.id === worldId);
  if (startIdx < 0) return; // unknown world, no-op
  // Evaluate from the beginning to keep chain canonical (cheap: small world count).

  // Working copy so cascade sees prior updates within this pass.
  const worldStatuses: Record<string, WorldStatus> = { ...progress.worlds };

  const emit = (id: string, status: WorldStatus) => {
    if (worldStatuses[id] === status) return;
    worldStatuses[id] = status;
    actions.setWorldStatus(id, status);
  };

  // Forward cascade through full chain to keep progression canonical.
  for (let i = 0; i < ordered.length; i += 1) {
    const world = ordered[i];
    const currentProgress = withWorldStatuses(progress, worldStatuses);
    const unlock = evaluateWorldUnlock(world, currentProgress, worlds);

    if (!unlock.unlocked) {
      // Chain is broken here and beyond; ensure locked.
      if (worldStatuses[world.id] !== "completed") {
        // Do not downgrade completed worlds that somehow exist; but normally unreachable.
        emit(world.id, "locked");
      }
      continue;
    }

    const completion = evaluateWorldCompletion(world, currentProgress, worlds);
    if (completion.completed) {
      emit(world.id, "completed");
      continue;
    }

    // Unlocked but not completed: preserve in_progress if set, else available.
    const stored = worldStatuses[world.id];
    if (stored === "in_progress") emit(world.id, "in_progress");
    else emit(world.id, "available");
  }
}

export function isWorldAccessible(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
): boolean {
  return evaluateWorldUnlock(world, progress, worlds).unlocked;
}

export function getWorldLockState(
  world: World,
  progress: WorldPrototypeProgress,
  worlds: World[],
) {
  const unlock = evaluateWorldUnlock(world, progress, worlds);
  const status = deriveWorldStatus(world, progress, worlds);
  return {
    unlocked: unlock.unlocked,
    status,
    requirements: unlock.requirements,
  };
}

/**
 * Normalize derived statuses (locations, world availability) from quest/activity
 * progress. Does not invent completion for worlds that aren't earned; it only
 * fills in statuses that can be deterministically derived.
 */
export function normalizeWorldProgress(
  progress: WorldPrototypeProgress,
  worlds: World[],
): WorldPrototypeProgress {
  const worldStatuses: Record<string, WorldStatus> = { ...progress.worlds };
  const locationStatuses: Record<string, WorldStatus> = {
    ...progress.locations,
  };

  // Derive location completion from MAIN quests only.
  // Side quests are optional and do not block location/world progression.
  for (const world of worlds) {
    for (const region of world.regions) {
      for (const loc of region.locations) {
        const mainQuests = loc.quests.filter((q) => q.type === "main");
        const tracked = mainQuests.length > 0 ? mainQuests : loc.quests;
        const total = tracked.length;
        if (total > 0) {
          const allDone = tracked.every(
            (q) => (progress.quests[q.id] ?? q.status) === "completed",
          );
          if (allDone) locationStatuses[loc.id] = "completed";
          else if (
            locationStatuses[loc.id] !== "completed" &&
            tracked.some((q) => {
              const s = progress.quests[q.id] ?? q.status;
              return s === "in_progress" || s === "completed";
            })
          ) {
            locationStatuses[loc.id] = "in_progress";
          }
        }
      }
    }
  }

  const normalized: WorldPrototypeProgress = {
    ...progress,
    worlds: worldStatuses,
    locations: locationStatuses,
  };

  // Canonical world chain status.
  const ordered = worlds.slice().sort((a, b) => a.order - b.order);
  for (const world of ordered) {
    const status = deriveWorldStatus(world, normalized, worlds);
    normalized.worlds[world.id] = status;
  }

  // Sequential unlock derivation for unlocked worlds only.
  // Main quests unlock sequentially and gate location progression.
  // Side quests are available when the location is available (not locked), but never block progression.
  const questStatuses: Record<string, WorldStatus> = { ...progress.quests };
  for (const world of ordered) {
    const worldStatus = normalized.worlds[world.id] ?? world.status;
    if (worldStatus === "locked") continue;

    const flatLocations = world.regions
      .slice()
      .sort((a, b) => a.order - b.order)
      .flatMap((r) => r.locations.slice().sort((a, b) => a.order - b.order));

    for (let i = 0; i < flatLocations.length; i += 1) {
      const loc = flatLocations[i];
      const prevLoc = flatLocations[i - 1];
      const locStatus = normalized.locations[loc.id] ?? loc.status;

      if (i === 0) {
        if (locStatus === "locked") normalized.locations[loc.id] = "available";
      } else {
        const prevStatus = normalized.locations[prevLoc.id] ?? prevLoc.status;
        if (locStatus === "locked" && prevStatus === "completed") {
          normalized.locations[loc.id] = "available";
        }
      }

      const effectiveLocStatus = normalized.locations[loc.id] ?? loc.status;
      const quests = loc.quests.slice().sort((a, b) => a.order - b.order);
      const mainQuests = quests.filter((q) => q.type === "main");

      for (const quest of quests) {
        const qStatus = questStatuses[quest.id] ?? quest.status;
        if (qStatus !== "locked") continue;
        if (effectiveLocStatus === "locked") continue;

        if (quest.type !== "main") {
          // Side/challenge quests: available when location is available, no main-quest gating.
          questStatuses[quest.id] = "available";
          continue;
        }

        const mainIndex = mainQuests.findIndex((q) => q.id === quest.id);
        if (mainIndex <= 0) {
          questStatuses[quest.id] = "available";
          continue;
        }
        const prevMain = mainQuests[mainIndex - 1];
        const prevMainStatus = questStatuses[prevMain.id] ?? prevMain.status;
        if (prevMainStatus === "completed") {
          questStatuses[quest.id] = "available";
        }
      }
    }
  }

  return { ...normalized, quests: questStatuses };
}

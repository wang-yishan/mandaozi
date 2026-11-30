import { getWorldById, MOCK_WORLDS } from "../mock/worlds";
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
  return worlds.find((w) => w.id === worldId) ?? getWorldById(worldId);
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
): boolean {
  if (world.completionRequirements.length === 0) return false;
  return world.completionRequirements.every(
    (req) => evaluateRequirement(req, progress, MOCK_WORLDS).met,
  );
}

export function evaluateRequirement(
  req: WorldRequirement,
  progress: WorldPrototypeProgress,
  worlds: World[] = MOCK_WORLDS,
): RequirementResult {
  const world = getWorld(req.worldId, worlds);
  if (!world) {
    return { requirement: req, met: false, label: "Unknown world requirement" };
  }

  if (req.type === "complete_world") {
    const storedCompleted = progress.worlds[world.id] === "completed";
    const derivedCompleted = isWorldCompletedByRequirements(world, progress);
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
  worlds: World[] = MOCK_WORLDS,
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
  worlds: World[] = MOCK_WORLDS,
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
  worlds: World[] = MOCK_WORLDS,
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

export function getNextWorld(world: World, worlds: World[] = MOCK_WORLDS) {
  return (
    worlds
      .slice()
      .sort((a, b) => a.order - b.order)
      .find((w) => w.order === world.order + 1) ?? null
  );
}

export function applyWorldProgression(
  worldId: string,
  progress: WorldPrototypeProgress,
  actions: {
    setWorldStatus: (id: string, status: WorldStatus) => void;
  },
  worlds: World[] = MOCK_WORLDS,
) {
  const world = getWorld(worldId, worlds);
  if (!world) return;

  const completion = evaluateWorldCompletion(world, progress, worlds);
  if (completion.completed && progress.worlds[world.id] !== "completed") {
    actions.setWorldStatus(world.id, "completed");
  }

  const currentStatus =
    completion.completed || progress.worlds[world.id] === "completed"
      ? "completed"
      : deriveWorldStatus(world, progress, worlds);

  if (currentStatus === "completed") {
    const next = getNextWorld(world, worlds);
    if (next) {
      const unlock = evaluateWorldUnlock(next, progress, worlds);
      const nextStored = progress.worlds[next.id];
      if (unlock.unlocked && (!nextStored || nextStored === "locked")) {
        actions.setWorldStatus(next.id, "available");
      }
    }
  }
}

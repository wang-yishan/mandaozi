import {
  isWorldAccessible,
  normalizeWorldProgress,
} from "../domain/world-progression";
import type {
  RecordWorldEventInput,
  RecordWorldEventResult,
  WorldContentReader,
  WorldProgressStore,
} from "../ports";

/**
 * Application use-case: record a player world event.
 * Pure business orchestration (depends on ports only) — no Next/DB/session imports.
 */
export async function recordWorldEvent(
  input: RecordWorldEventInput & { userId: string },
  deps: {
    content: WorldContentReader;
    progressStore: WorldProgressStore;
    createEventId: () => string;
  },
): Promise<RecordWorldEventResult> {
  const worlds = await deps.content.listPublishedWorlds();
  const world = worlds.find((w) => w.id === input.worldId);
  if (!world) return { ok: false, reason: "invalid-world" };

  const progress = normalizeWorldProgress(
    await deps.progressStore.getProgress(input.userId),
    worlds,
  );
  if (!isWorldAccessible(world, progress, worlds)) {
    return { ok: false, reason: "world-locked" };
  }

  if (input.locationId) {
    const locExists = world.regions.some((r) =>
      r.locations.some((l) => l.id === input.locationId),
    );
    if (!locExists) return { ok: false, reason: "invalid-location" };
  }
  if (input.questId) {
    const questSummary = world.regions
      .flatMap((r) => r.locations)
      .flatMap((l) => l.quests)
      .find((q) => q.id === input.questId);
    if (!questSummary) return { ok: false, reason: "invalid-quest" };
    if (input.locationId && questSummary.locationId !== input.locationId) {
      return { ok: false, reason: "invalid-quest" };
    }
    if (input.activityId) {
      const quest = await deps.content.getQuestById(input.questId);
      if (!quest || quest.worldId !== input.worldId) {
        return { ok: false, reason: "invalid-quest" };
      }
      if (!quest.activityIds.includes(input.activityId)) {
        return { ok: false, reason: "invalid-activity" };
      }
    }
  } else if (input.activityId) {
    // Without questId we cannot cheaply prove ownership; reject to avoid orphan activity events.
    return { ok: false, reason: "invalid-activity" };
  }

  if (
    input.eventType === "quest_completed" ||
    input.eventType === "world_completed" ||
    input.eventType === "activity_completed"
  ) {
    const exists = await deps.progressStore.hasEvent({
      userId: input.userId,
      eventType: input.eventType,
      worldId: input.worldId,
      questId: input.questId ?? undefined,
      activityId: input.activityId ?? undefined,
    });
    if (exists) return { ok: true, deduped: true };
  }

  await deps.progressStore.recordEvent({
    id: deps.createEventId(),
    userId: input.userId,
    worldId: input.worldId,
    locationId: input.locationId ?? null,
    questId: input.questId ?? null,
    activityId: input.activityId ?? null,
    eventType: input.eventType,
    score: input.score ?? null,
    exp: input.exp ?? 0,
    payload: {},
  });
  return { ok: true };
}

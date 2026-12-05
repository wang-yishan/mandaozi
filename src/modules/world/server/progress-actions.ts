"use server";

import {
  getPlayerWorldProgress,
  hasWorldPlayerEvent,
  recordWorldPlayerEvent,
} from "@/db/repositories/world-progress.repo";
import { getServerSession } from "@/features/auth/server/session";
import {
  isWorldAccessible,
  normalizeWorldProgress,
} from "../utils/world-progression";
import { getPlayerWorlds } from "./world-data";

type WorldEventType =
  | "quest_started"
  | "quest_completed"
  | "activity_completed"
  | "world_completed";

export async function recordWorldEventAction(input: {
  worldId: string;
  locationId?: string | null;
  questId?: string | null;
  activityId?: string | null;
  eventType: WorldEventType;
  score?: number | null;
  exp?: number;
}) {
  try {
    const session = await getServerSession();
    const userId = session?.user?.id;
    if (!userId) return { ok: false as const, reason: "no-session" as const };

    const worlds = await getPlayerWorlds();
    const world = worlds.find((w) => w.id === input.worldId);
    if (!world) return { ok: false as const, reason: "invalid-world" as const };

    const progress = normalizeWorldProgress(
      await getPlayerWorldProgress(userId),
      worlds,
    );
    if (!isWorldAccessible(world, progress, worlds)) {
      return { ok: false as const, reason: "world-locked" as const };
    }

    // Basic entity ownership checks against world structure.
    if (input.locationId) {
      const locExists = world.regions.some((r) =>
        r.locations.some((l) => l.id === input.locationId),
      );
      if (!locExists)
        return { ok: false as const, reason: "invalid-location" as const };
    }
    if (input.questId) {
      const questExists = world.regions.some((r) =>
        r.locations.some((l) => l.quests.some((q) => q.id === input.questId)),
      );
      if (!questExists)
        return { ok: false as const, reason: "invalid-quest" as const };
    }

    // Dedupe completion events to keep event log clean.
    if (
      input.eventType === "quest_completed" ||
      input.eventType === "world_completed" ||
      input.eventType === "activity_completed"
    ) {
      const exists = await hasWorldPlayerEvent({
        userId,
        eventType: input.eventType,
        worldId: input.worldId,
        questId: input.questId ?? undefined,
        activityId: input.activityId ?? undefined,
      });
      if (exists) return { ok: true as const, deduped: true as const };
    }

    await recordWorldPlayerEvent({
      id: `wpe-${crypto.randomUUID()}`,
      userId,
      worldId: input.worldId,
      locationId: input.locationId ?? null,
      questId: input.questId ?? null,
      activityId: input.activityId ?? null,
      eventType: input.eventType,
      score: input.score ?? null,
      exp: input.exp ?? 0,
      payload: {},
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, reason: "error" as const };
  }
}

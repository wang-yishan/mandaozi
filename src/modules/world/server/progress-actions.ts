"use server";

import { getServerSession } from "@/lib/auth-session";
import { recordWorldPlayerEvent } from "@/db/repositories/world-progress.repo";

export async function recordWorldEventAction(input: {
  worldId: string;
  locationId?: string | null;
  questId?: string | null;
  activityId?: string | null;
  eventType: "quest_started" | "quest_completed" | "activity_completed" | "world_completed";
  score?: number | null;
  exp?: number;
}) {
  try {
    const session = await getServerSession();
    const userId = session?.user?.id;
    if (!userId) return { ok: false as const, reason: "no-session" as const };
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

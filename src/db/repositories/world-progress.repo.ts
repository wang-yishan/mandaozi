import { and, desc, eq, sql } from "drizzle-orm";
import type { WorldPrototypeProgress } from "@/modules/world-client/types/progress";
import { EMPTY_WORLD_PROGRESS } from "@/modules/world-client/types/progress";
import { db } from "../index";
import { cmsWorldPlayerEvents } from "../schema";

export async function recordWorldPlayerEvent(input: {
  id: string;
  userId: string;
  worldId: string;
  locationId?: string | null;
  questId?: string | null;
  activityId?: string | null;
  eventType: string;
  score?: number | null;
  exp?: number;
  payload?: Record<string, unknown>;
}) {
  await db
    .insert(cmsWorldPlayerEvents)
    .values({
      id: input.id,
      userId: input.userId,
      worldId: input.worldId,
      locationId: input.locationId ?? null,
      questId: input.questId ?? null,
      activityId: input.activityId ?? null,
      eventType: input.eventType,
      score: input.score ?? null,
      exp: input.exp ?? 0,
      payloadJson: JSON.stringify(input.payload ?? {}),
      createdAt: new Date(),
    })
    .run();
}

export type WorldPlayerEventRow = {
  worldId: string;
  locationId: string | null;
  questId: string | null;
  activityId: string | null;
  eventType: string;
  score: number | null;
  exp: number;
};

/**
 * Pure builder - turns event rows into the client/server progress shape.
 * Exported for testing and reuse.
 */
export function buildWorldProgressFromEvents(
  events: WorldPlayerEventRow[],
): WorldPrototypeProgress {
  const progress: WorldPrototypeProgress = {
    ...EMPTY_WORLD_PROGRESS,
    worlds: {},
    locations: {},
    quests: {},
    activities: {},
    dialogueResponses: {},
    expEarned: 0,
  };

  for (const e of events) {
    if (e.exp) progress.expEarned += e.exp;

    if (e.eventType === "quest_completed" && e.questId) {
      progress.quests[e.questId] = "completed";
    } else if (e.eventType === "quest_started" && e.questId) {
      if (progress.quests[e.questId] !== "completed") {
        progress.quests[e.questId] = "in_progress";
      }
    }

    if (e.eventType === "activity_completed" && e.activityId) {
      const prev = progress.activities[e.activityId];
      progress.activities[e.activityId] = {
        completed: true,
        correct: prev?.correct ?? (e.score == null ? undefined : e.score > 0),
        score: e.score ?? prev?.score,
      };
    }

    if (e.eventType === "world_completed" && e.worldId) {
      progress.worlds[e.worldId] = "completed";
    }
  }

  return progress;
}

export async function getPlayerWorldProgress(
  userId: string,
): Promise<WorldPrototypeProgress> {
  const events = await db
    .select({
      worldId: cmsWorldPlayerEvents.worldId,
      locationId: cmsWorldPlayerEvents.locationId,
      questId: cmsWorldPlayerEvents.questId,
      activityId: cmsWorldPlayerEvents.activityId,
      eventType: cmsWorldPlayerEvents.eventType,
      score: cmsWorldPlayerEvents.score,
      exp: cmsWorldPlayerEvents.exp,
    })
    .from(cmsWorldPlayerEvents)
    .where(eq(cmsWorldPlayerEvents.userId, userId))
    .all();

  return buildWorldProgressFromEvents(events as WorldPlayerEventRow[]);
}

export async function hasWorldPlayerEvent(input: {
  userId: string;
  eventType: string;
  worldId?: string;
  questId?: string;
  activityId?: string;
}): Promise<boolean> {
  const conditions = [
    eq(cmsWorldPlayerEvents.userId, input.userId),
    eq(cmsWorldPlayerEvents.eventType, input.eventType),
  ];
  if (input.worldId)
    conditions.push(eq(cmsWorldPlayerEvents.worldId, input.worldId));
  if (input.questId)
    conditions.push(eq(cmsWorldPlayerEvents.questId, input.questId));
  if (input.activityId)
    conditions.push(eq(cmsWorldPlayerEvents.activityId, input.activityId));

  const row = await db
    .select({ id: cmsWorldPlayerEvents.id })
    .from(cmsWorldPlayerEvents)
    .where(and(...conditions))
    .limit(1)
    .get();
  return Boolean(row);
}

export async function getWorldAnalytics(worldId: string) {
  const rows = await db
    .select({
      eventType: cmsWorldPlayerEvents.eventType,
      count: sql<number>`count(*)`,
      users: sql<number>`count(distinct ${cmsWorldPlayerEvents.userId})`,
      exp: sql<number>`coalesce(sum(${cmsWorldPlayerEvents.exp}), 0)`,
    })
    .from(cmsWorldPlayerEvents)
    .where(eq(cmsWorldPlayerEvents.worldId, worldId))
    .groupBy(cmsWorldPlayerEvents.eventType)
    .all();

  const recent = await db
    .select()
    .from(cmsWorldPlayerEvents)
    .where(eq(cmsWorldPlayerEvents.worldId, worldId))
    .orderBy(desc(cmsWorldPlayerEvents.createdAt))
    .limit(20)
    .all();

  return { rows, recent };
}

import { and, desc, eq, sql } from "drizzle-orm";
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
  await db.insert(cmsWorldPlayerEvents).values({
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
  }).run();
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

"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { userQuests } from "@/db/schema";
import { getServerSession } from "@/features/auth/server/session";
import {
  acceptQuest,
  completeObjective,
  getNpcInteraction,
  getUserQuestProgress,
  listUserQuests,
} from "./quest-service";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }
  return userId;
}

export async function getNpcInteractionAction(npcId: string) {
  const userId = await requireUserId();
  return await getNpcInteraction({ npcId, userId });
}

export async function acceptQuestAction(input: {
  questId: string;
  npcId?: string | null;
}) {
  const userId = await requireUserId();
  return await acceptQuest({
    userId,
    questId: input.questId,
    npcId: input.npcId ?? null,
  });
}

export async function completeObjectiveAction(input: {
  userQuestId: string;
  objectiveId: string;
}) {
  const userId = await requireUserId();
  return await completeObjective({
    userId,
    userQuestId: input.userQuestId,
    objectiveId: input.objectiveId,
  });
}

export async function getUserQuestProgressAction(userQuestId: string) {
  const userId = await requireUserId();
  return await getUserQuestProgress({ userId, userQuestId });
}

export async function listUserQuestsAction() {
  const userId = await requireUserId();
  return await listUserQuests({ userId });
}

export async function getAcceptedQuestIdsAction(questIds: string[]) {
  const userId = await requireUserId();
  const unique = Array.from(
    new Set(questIds.filter((id) => typeof id === "string" && id.length > 0)),
  );
  if (unique.length === 0) return [] as string[];
  const rows = await db
    .select({ questId: userQuests.questId })
    .from(userQuests)
    .where(
      and(eq(userQuests.userId, userId), inArray(userQuests.questId, unique)),
    )
    .all();
  return rows.map((r: { questId: string }) => r.questId);
}

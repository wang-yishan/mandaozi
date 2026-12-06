"use server";

import { headers } from "next/headers";
import { z } from "zod";
import {
  completeMasteryNodeInDb,
  getLearningItemById,
  getLearningItemBySource,
  listLearningItemOccurrences,
  upsertUserLearningItemProgress,
} from "@/db/repositories/mastery.repo";
import { auth } from "@/features/auth/server/config";

const completeLearningItemSchema = z.object({
  learningItemId: z.string().min(1),
});

const completeBySourceSchema = z.object({
  sourceType: z.literal("world_lesson"),
  sourceRef: z.string().min(1),
});

async function requireUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  return session.user.id;
}

/**
 * P2 (server-authoritative): Mark a learning item completed for the current user.
 * Also attempts to complete any linked roadmap nodes (best-effort) if occurrences exist.
 */
export async function completeLearningItemAction(
  input: z.input<typeof completeLearningItemSchema>,
) {
  const userId = await requireUserId();
  const parsed = completeLearningItemSchema.parse(input);
  const item = await getLearningItemById(parsed.learningItemId);
  if (!item) {
    return { ok: false as const, error: "LEARNING_ITEM_NOT_FOUND" as const };
  }
  if (!item.active) {
    return { ok: false as const, error: "LEARNING_ITEM_INACTIVE" as const };
  }
  await upsertUserLearningItemProgress({
    userId,
    learningItemId: parsed.learningItemId,
    status: "completed",
  });
  // Best-effort: try to complete linked roadmap node(s)
  try {
    const occurrences = await listLearningItemOccurrences(
      parsed.learningItemId,
    );
    for (const occ of occurrences) {
      try {
        completeMasteryNodeInDb({
          userId,
          learningItemId: parsed.learningItemId,
          roadmapId: occ.roadmapId,
          nodeId: occ.nodeId,
        });
      } catch {
        // ignore per-occurrence errors (locked, missing assessments, etc.)
      }
    }
  } catch {
    // ignore
  }
  return { ok: true as const, learningItemId: parsed.learningItemId };
}

/**
 * P2 (server-authoritative): Mark a learning item completed by (sourceType, sourceRef).
 * Also attempts to complete any linked roadmap nodes (best-effort).
 */
export async function completeLearningItemBySourceAction(
  input: z.input<typeof completeBySourceSchema>,
) {
  const userId = await requireUserId();
  const parsed = completeBySourceSchema.parse(input);
  const item = await getLearningItemBySource(
    parsed.sourceType,
    parsed.sourceRef,
  );
  if (!item) {
    return { ok: false as const, error: "LEARNING_ITEM_NOT_FOUND" as const };
  }
  if (!item.active) {
    return { ok: false as const, error: "LEARNING_ITEM_INACTIVE" as const };
  }
  await upsertUserLearningItemProgress({
    userId,
    learningItemId: item.id,
    status: "completed",
  });
  try {
    const occurrences = await listLearningItemOccurrences(item.id);
    for (const occ of occurrences) {
      try {
        completeMasteryNodeInDb({
          userId,
          learningItemId: item.id,
          roadmapId: occ.roadmapId,
          nodeId: occ.nodeId,
        });
      } catch {
        // ignore per-occurrence errors
      }
    }
  } catch {
    // ignore
  }
  return { ok: true as const, learningItemId: item.id };
}

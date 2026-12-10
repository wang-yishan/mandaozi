/* biome-ignore-all lint/suspicious/noExplicitAny: drizzle DB rows are untyped in this codebase (Db = any) */
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  cmsWorldDialogues,
  cmsWorldNpcs,
  cmsWorldObjectives,
  cmsWorldPlayerEvents,
  cmsWorldQuests,
  cmsWorldScenarios,
  userProgress,
  userQuestObjectives,
  userQuests,
} from "@/db/schema";
import type {
  DialogueLine,
  DialogueResponseOption,
} from "@/modules/world-client/types/npc";
import type { QuestType } from "@/modules/world-client/types/world";

export type UserQuestStatus =
  | "locked"
  | "available"
  | "in_progress"
  | "completed";

export interface NpcQuestView {
  id: string;
  scenarioId: string;
  type: QuestType;
  order: number;
  title: string;
  description: string;
  story: string;
  rewardExp: number;
  objectiveCount: number;
  userStatus: UserQuestStatus | "not_taken";
  userQuestId: string | null;
}

export interface NpcInteractionResult {
  npc: {
    id: string;
    worldId: string;
    name: string;
    role: string;
    avatar: string;
    personality: string;
  };
  dialogue: {
    id: string;
    lines: DialogueLine[];
    responses: DialogueResponseOption[];
  };
  scenario: {
    id: string;
    title: string;
    goal: string;
  } | null;
  quests: {
    main: NpcQuestView[];
    side: NpcQuestView[];
  };
}

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function now(): Date {
  return new Date();
}

async function awardQuestXpToUser(userId: string, xp: number): Promise<void> {
  if (xp <= 0) return;
  const existing = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, userId))
    .get();
  const t = now();
  if (existing) {
    await db
      .update(userProgress)
      .set({ xp: ((existing.xp as number) ?? 0) + xp, updatedAt: t })
      .where(eq(userProgress.userId, userId))
      .run();
  } else {
    await db
      .insert(userProgress)
      .values({
        userId,
        xp,
        wordsMastered: 0,
        lessonsCompleted: 0,
        streakDays: 0,
        accuracy: 0,
        claimedDailyReward: false,
        updatedAt: t,
      })
      .run();
  }
}

function toIso(value: Date | number | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString();
}

async function getNpcRow(npcId: string) {
  return await db
    .select()
    .from(cmsWorldNpcs)
    .where(eq(cmsWorldNpcs.id, npcId))
    .get();
}

async function getDialogueForNpc(npcId: string, worldId: string) {
  const row = await db
    .select()
    .from(cmsWorldDialogues)
    .where(
      and(
        eq(cmsWorldDialogues.npcId, npcId),
        eq(cmsWorldDialogues.worldId, worldId),
      ),
    )
    .get();
  if (!row) {
    return {
      id: `dlg-${npcId}`,
      lines: [] as DialogueLine[],
      responses: [] as DialogueResponseOption[],
    };
  }
  return {
    id: row.id as string,
    lines: parseJson<DialogueLine[]>(row.linesJson as string, []),
    responses: parseJson<DialogueResponseOption[]>(
      row.responsesJson as string,
      [],
    ),
  };
}

async function findScenarioForNpc(npcId: string, worldId: string) {
  // Scenarios store npcIds as JSON array. We scan scenarios in the world and match in JS.
  // This keeps logic simple and avoids DB-specific JSON operators.
  const rows = await db
    .select()
    .from(cmsWorldScenarios)
    .where(eq(cmsWorldScenarios.worldId, worldId))
    .all();
  for (const row of rows) {
    const npcIds = parseJson<string[]>(row.npcIdsJson as string, []);
    if (npcIds.includes(npcId)) return row;
  }
  return null;
}

function normalizeQuestType(value: unknown): QuestType {
  return value === "side" || value === "challenge" ? value : "main";
}

export async function getNpcInteraction(input: {
  npcId: string;
  userId: string;
}): Promise<NpcInteractionResult | null> {
  const npc = await getNpcRow(input.npcId);
  if (!npc) return null;

  const worldId = npc.worldId as string;
  const dialogue = await getDialogueForNpc(input.npcId, worldId);
  const scenario = await findScenarioForNpc(input.npcId, worldId);

  if (!scenario) {
    return {
      npc: {
        id: npc.id as string,
        worldId,
        name: npc.name as string,
        role: (npc.role as string) ?? "",
        avatar: (npc.avatar as string) ?? "??",
        personality: (npc.personality as string) ?? "",
      },
      dialogue,
      scenario: null,
      quests: { main: [], side: [] },
    };
  }

  const questRows = await db
    .select()
    .from(cmsWorldQuests)
    .where(eq(cmsWorldQuests.scenarioId, scenario.id as string))
    .orderBy(asc(cmsWorldQuests.order))
    .all();
  const questIds = questRows.map((q: any) => q.id as string);
  const userQuestRows =
    questIds.length === 0
      ? []
      : await db
          .select()
          .from(userQuests)
          .where(
            and(
              eq(userQuests.userId, input.userId),
              inArray(userQuests.questId, questIds),
            ),
          )
          .all();
  const userQuestByQuestId = new Map<string, any>();
  for (const uq of userQuestRows as any[]) {
    userQuestByQuestId.set(uq.questId as string, uq);
  }

  // Objective counts per quest
  const objectiveRows =
    questIds.length === 0
      ? []
      : await db
          .select({
            id: cmsWorldObjectives.id,
            questId: cmsWorldObjectives.questId,
          })
          .from(cmsWorldObjectives)
          .where(inArray(cmsWorldObjectives.questId, questIds))
          .all();
  const objectiveCountByQuest = new Map<string, number>();
  for (const o of objectiveRows as any[]) {
    const qid = o.questId as string;
    objectiveCountByQuest.set(qid, (objectiveCountByQuest.get(qid) ?? 0) + 1);
  }
  const toView = (q: any): NpcQuestView => {
    const uq = userQuestByQuestId.get(q.id as string);
    const reward = parseJson<{ exp?: number }>(q.rewardJson as string, {
      exp: 0,
    });
    const status: UserQuestStatus | "not_taken" = uq
      ? ((uq.status as UserQuestStatus) ?? "in_progress")
      : "not_taken";
    return {
      id: q.id as string,
      scenarioId: q.scenarioId as string,
      type: normalizeQuestType(q.type),
      order: (q.order as number) ?? 0,
      title: (q.title as string) ?? "",
      description: (q.description as string) ?? "",
      story: (q.story as string) ?? "",
      rewardExp: typeof reward.exp === "number" ? reward.exp : 0,
      objectiveCount: objectiveCountByQuest.get(q.id as string) ?? 0,
      userStatus: status,
      userQuestId: uq ? (uq.id as string) : null,
    };
  };

  const views = (questRows as any[]).map(toView);
  return {
    npc: {
      id: npc.id as string,
      worldId,
      name: npc.name as string,
      role: (npc.role as string) ?? "",
      avatar: (npc.avatar as string) ?? "??",
      personality: (npc.personality as string) ?? "",
    },
    dialogue,
    scenario: {
      id: scenario.id as string,
      title: (scenario.title as string) ?? "",
      goal: (scenario.goal as string) ?? "",
    },
    quests: {
      main: views.filter((v) => v.type === "main"),
      side: views.filter((v) => v.type === "side" || v.type === "challenge"),
    },
  };
}

export type AcceptQuestResult =
  | {
      ok: true;
      userQuestId: string;
      status: "in_progress";
      alreadyAccepted: false;
    }
  | {
      ok: false;
      error:
        | "QUEST_NOT_FOUND"
        | "ALREADY_ACCEPTED"
        | "NPC_NOT_FOUND"
        | "INVALID_NPC_FOR_QUEST";
    };

export async function acceptQuest(input: {
  userId: string;
  questId: string;
  npcId?: string | null;
}): Promise<AcceptQuestResult> {
  const quest = await db
    .select()
    .from(cmsWorldQuests)
    .where(eq(cmsWorldQuests.id, input.questId))
    .get();
  if (!quest) return { ok: false, error: "QUEST_NOT_FOUND" };

  // If npcId is provided, validate the NPC belongs to the quest's scenario.
  if (input.npcId) {
    const npc = await getNpcRow(input.npcId);
    if (!npc) return { ok: false, error: "NPC_NOT_FOUND" };
    const scenario = await db
      .select()
      .from(cmsWorldScenarios)
      .where(eq(cmsWorldScenarios.id, quest.scenarioId as string))
      .get();
    const npcIds = parseJson<string[]>((scenario as any)?.npcIdsJson, []);
    if (!npcIds.includes(input.npcId)) {
      return { ok: false, error: "INVALID_NPC_FOR_QUEST" };
    }
  }

  const existing = await db
    .select()
    .from(userQuests)
    .where(
      and(
        eq(userQuests.userId, input.userId),
        eq(userQuests.questId, input.questId),
      ),
    )
    .get();

  if (existing) {
    // Rule: cannot accept same quest again (even if completed).
    return { ok: false, error: "ALREADY_ACCEPTED" };
  }

  const t = now();
  const userQuestId = newId("uq");

  await db
    .insert(userQuests)
    .values({
      id: userQuestId,
      userId: input.userId,
      questId: input.questId,
      npcId: input.npcId ?? null,
      status: "in_progress",
      startedAt: t,
      completedAt: null,
      xpAwarded: 0,
      createdAt: t,
      updatedAt: t,
    })
    .run();

  // Create objective progress rows for all quest objectives.
  const objectives = await db
    .select()
    .from(cmsWorldObjectives)
    .where(eq(cmsWorldObjectives.questId, input.questId))
    .orderBy(asc(cmsWorldObjectives.order))
    .all();

  for (const obj of objectives as any[]) {
    await db
      .insert(userQuestObjectives)
      .values({
        id: newId("uqo"),
        userQuestId,
        objectiveId: obj.id as string,
        completed: false,
        completedAt: null,
        createdAt: t,
        updatedAt: t,
      })
      .run();
  }

  // Record event.
  await db
    .insert(cmsWorldPlayerEvents)
    .values({
      id: newId("evt"),
      userId: input.userId,
      worldId: quest.worldId as string,
      locationId: (quest.locationId as string) ?? null,
      questId: input.questId,
      activityId: null,
      eventType: "quest_started",
      score: null,
      exp: 0,
      payloadJson: JSON.stringify({ npcId: input.npcId ?? null, userQuestId }),
      createdAt: t,
    })
    .run();

  return {
    ok: true,
    userQuestId,
    status: "in_progress",
    alreadyAccepted: false,
  };
}

export type CompleteObjectiveResult =
  | {
      ok: true;
      userQuestId: string;
      objectiveId: string;
      questCompleted: boolean;
      xpAwarded: number;
    }
  | {
      ok: false;
      error:
        | "USER_QUEST_NOT_FOUND"
        | "OBJECTIVE_NOT_FOUND"
        | "FORBIDDEN"
        | "QUEST_ALREADY_COMPLETED";
    };

export async function completeObjective(input: {
  userId: string;
  userQuestId: string;
  objectiveId: string;
}): Promise<CompleteObjectiveResult> {
  const uq = await db
    .select()
    .from(userQuests)
    .where(eq(userQuests.id, input.userQuestId))
    .get();
  if (!uq) return { ok: false, error: "USER_QUEST_NOT_FOUND" };
  if ((uq.userId as string) !== input.userId)
    return { ok: false, error: "FORBIDDEN" };
  if ((uq.status as string) === "completed") {
    return { ok: false, error: "QUEST_ALREADY_COMPLETED" };
  }

  const objectiveRow = await db
    .select()
    .from(userQuestObjectives)
    .where(
      and(
        eq(userQuestObjectives.userQuestId, input.userQuestId),
        eq(userQuestObjectives.objectiveId, input.objectiveId),
      ),
    )
    .get();
  if (!objectiveRow) return { ok: false, error: "OBJECTIVE_NOT_FOUND" };

  const t = now();
  if (!objectiveRow.completed) {
    await db
      .update(userQuestObjectives)
      .set({ completed: true, completedAt: t, updatedAt: t })
      .where(eq(userQuestObjectives.id, objectiveRow.id as string))
      .run();
  }

  // Check if all required objectives are completed.
  const questId = uq.questId as string;
  const requiredObjectives = await db
    .select()
    .from(cmsWorldObjectives)
    .where(
      and(
        eq(cmsWorldObjectives.questId, questId),
        eq(cmsWorldObjectives.required, true),
      ),
    )
    .all();

  const requiredIds = new Set(
    (requiredObjectives as any[]).map((o) => o.id as string),
  );
  // If there are no required objectives, treat as completable only via explicit complete (but we still allow completion when none required).
  const allRows = await db
    .select()
    .from(userQuestObjectives)
    .where(eq(userQuestObjectives.userQuestId, input.userQuestId))
    .all();

  const completedIds = new Set(
    (allRows as any[])
      .filter((r) => r.completed === true || r.completed === 1)
      .map((r) => r.objectiveId as string),
  );
  // objective we just marked
  completedIds.add(input.objectiveId);

  const allRequiredDone =
    requiredIds.size === 0
      ? (allRows as any[]).length > 0 &&
        (allRows as any[]).every(
          (r) =>
            r.objectiveId === input.objectiveId ||
            r.completed === true ||
            r.completed === 1,
        )
      : [...requiredIds].every((id) => completedIds.has(id));

  if (allRequiredDone) {
    const result = await completeQuest({
      userId: input.userId,
      userQuestId: input.userQuestId,
    });
    return {
      ok: true,
      userQuestId: input.userQuestId,
      objectiveId: input.objectiveId,
      questCompleted: result.ok ? result.completed : false,
      xpAwarded: result.ok ? result.xpAwarded : 0,
    };
  }

  // Touch user_quest updatedAt
  await db
    .update(userQuests)
    .set({ updatedAt: t })
    .where(eq(userQuests.id, input.userQuestId))
    .run();

  return {
    ok: true,
    userQuestId: input.userQuestId,
    objectiveId: input.objectiveId,
    questCompleted: false,
    xpAwarded: 0,
  };
}

export type CompleteQuestResult =
  | { ok: true; completed: boolean; xpAwarded: number }
  | {
      ok: false;
      error: "USER_QUEST_NOT_FOUND" | "FORBIDDEN" | "ALREADY_COMPLETED";
    };

export async function completeQuest(input: {
  userId: string;
  userQuestId: string;
}): Promise<CompleteQuestResult> {
  const uq = await db
    .select()
    .from(userQuests)
    .where(eq(userQuests.id, input.userQuestId))
    .get();
  if (!uq) return { ok: false, error: "USER_QUEST_NOT_FOUND" };
  if ((uq.userId as string) !== input.userId)
    return { ok: false, error: "FORBIDDEN" };
  if ((uq.status as string) === "completed") {
    return {
      ok: true,
      completed: false,
      xpAwarded: (uq.xpAwarded as number) ?? 0,
    };
  }

  const quest = await db
    .select()
    .from(cmsWorldQuests)
    .where(eq(cmsWorldQuests.id, uq.questId as string))
    .get();

  const reward = parseJson<{ exp?: number }>((quest as any)?.rewardJson, {
    exp: 0,
  });
  const xpAwarded =
    typeof reward.exp === "number" && reward.exp > 0
      ? Math.floor(reward.exp)
      : 0;
  const t = now();

  await db
    .update(userQuests)
    .set({
      status: "completed",
      completedAt: t,
      xpAwarded,
      updatedAt: t,
    })
    .where(eq(userQuests.id, input.userQuestId))
    .run();

  await db
    .insert(cmsWorldPlayerEvents)
    .values({
      id: newId("evt"),
      userId: input.userId,
      worldId: (quest as any)?.worldId as string,
      locationId: ((quest as any)?.locationId as string) ?? null,
      questId: uq.questId as string,
      activityId: null,
      eventType: "quest_completed",
      score: null,
      exp: xpAwarded,
      payloadJson: JSON.stringify({
        userQuestId: input.userQuestId,
        npcId: (uq as any).npcId ?? null,
      }),
      createdAt: t,
    })
    .run();

  // Server-authoritative XP award (idempotent because completed quests return early above).
  await awardQuestXpToUser(input.userId, xpAwarded);

  return { ok: true, completed: true, xpAwarded };
}

export async function getUserQuestProgress(input: {
  userId: string;
  userQuestId: string;
}) {
  const uq = await db
    .select()
    .from(userQuests)
    .where(
      and(
        eq(userQuests.id, input.userQuestId),
        eq(userQuests.userId, input.userId),
      ),
    )
    .get();
  if (!uq) return null;

  const objectiveRows = await db
    .select()
    .from(userQuestObjectives)
    .where(eq(userQuestObjectives.userQuestId, input.userQuestId))
    .all();

  const objectiveIds = (objectiveRows as any[]).map(
    (o) => o.objectiveId as string,
  );
  const defs =
    objectiveIds.length === 0
      ? []
      : await db
          .select()
          .from(cmsWorldObjectives)
          .where(inArray(cmsWorldObjectives.id, objectiveIds))
          .all();
  const defById = new Map<string, any>();
  for (const d of defs as any[]) defById.set(d.id as string, d);

  return {
    userQuest: {
      id: uq.id as string,
      questId: uq.questId as string,
      npcId: (uq.npcId as string) ?? null,
      status: uq.status as UserQuestStatus,
      startedAt: toIso(uq.startedAt as Date | number | null),
      completedAt: toIso(uq.completedAt as Date | number | null),
      xpAwarded: (uq.xpAwarded as number) ?? 0,
    },
    objectives: (objectiveRows as any[]).map((o) => {
      const def = defById.get(o.objectiveId as string);
      return {
        id: o.id as string,
        objectiveId: o.objectiveId as string,
        text: (def?.text as string) ?? "Objective",
        required: def?.required === true || def?.required === 1,
        completed: o.completed === true || o.completed === 1,
        completedAt: toIso(o.completedAt as Date | number | null),
      };
    }),
  };
}

export async function listUserQuests(input: { userId: string }) {
  const rows = await db
    .select()
    .from(userQuests)
    .where(eq(userQuests.userId, input.userId))
    .orderBy(asc(userQuests.createdAt))
    .all();

  const questIds = (rows as any[]).map((r) => r.questId as string);
  const questRows =
    questIds.length === 0
      ? []
      : await db
          .select()
          .from(cmsWorldQuests)
          .where(inArray(cmsWorldQuests.id, questIds))
          .all();
  const questById = new Map<string, any>();
  for (const q of questRows as any[]) questById.set(q.id as string, q);

  return (rows as any[]).map((r) => {
    const q = questById.get(r.questId as string);
    const reward = parseJson<{ exp?: number }>((q as any)?.rewardJson, {
      exp: 0,
    });
    return {
      id: r.id as string,
      questId: r.questId as string,
      npcId: (r.npcId as string) ?? null,
      status: r.status as UserQuestStatus,
      startedAt: toIso(r.startedAt as Date | number | null),
      completedAt: toIso(r.completedAt as Date | number | null),
      xpAwarded: (r.xpAwarded as number) ?? 0,
      questTitle: (q?.title as string) ?? "",
      questType: normalizeQuestType(q?.type),
      questDescription: (q?.description as string) ?? "",
      rewardExp: typeof reward.exp === "number" ? reward.exp : 0,
    };
  });
}

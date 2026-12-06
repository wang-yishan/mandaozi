import { and, asc, eq } from "drizzle-orm";
import type {
  CmsActivity,
  CmsDialogue,
  CmsLocation,
  CmsNpc,
  CmsObjective,
  CmsQuest,
  CmsRegion,
  CmsScenario,
  CmsWorld,
  CmsWorldAggregate,
  ContentStatus,
} from "@/modules/world-management/types/cms";
import { db } from "../index";
import {
  cmsWorldActivities,
  cmsWorldDialogues,
  cmsWorldLocations,
  cmsWorldNpcs,
  cmsWorldObjectives,
  cmsWorldQuests,
  cmsWorldRegions,
  cmsWorldScenarios,
  cmsWorlds,
} from "../schema";

function now() {
  return new Date();
}

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function toIso(value: Date | number | null | undefined): string {
  if (!value) return new Date(0).toISOString();
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString();
}

function mapWorld(row: any): CmsWorld {
  return {
    id: row.id,
    slug: row.slug,
    order: row.order ?? 0,
    name: row.name,
    subtitle: row.subtitle ?? "",
    theme: row.theme ?? "default",
    description: row.description ?? "",
    coverGradient: row.coverGradient ?? "from-[#4f46e5]/20 to-[#f5f7fb]",
    coverAccent: row.coverAccent ?? "#4f46e5",
    icon: row.icon ?? "🌍",
    mapImageUrl: row.mapImageUrl ?? null,
    totalExp: row.totalExp ?? 0,
    unlockRequirements: parseJson(row.unlockRequirementsJson, []),
    completionRequirements: parseJson(row.completionRequirementsJson, []),
    contentStatus: (row.contentStatus ?? "draft") as ContentStatus,
    publishedAt: row.publishedAt ? toIso(row.publishedAt) : null,
    createdBy: row.createdBy ?? null,
    updatedBy: row.updatedBy ?? null,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapRegion(row: any): CmsRegion {
  return {
    id: row.id,
    worldId: row.worldId,
    order: row.order ?? 0,
    name: row.name,
    description: row.description ?? "",
    mapX: row.mapX ?? null,
    mapY: row.mapY ?? null,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapLocation(row: any): CmsLocation {
  return {
    id: row.id,
    worldId: row.worldId,
    regionId: row.regionId,
    order: row.order ?? 0,
    name: row.name,
    description: row.description ?? "",
    sceneEmoji: row.sceneEmoji ?? "📍",
    sceneGradient:
      row.sceneGradient ?? "from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]",
    backgroundImageUrl: row.backgroundImageUrl ?? null,
    mapX: row.mapX ?? null,
    mapY: row.mapY ?? null,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapScenario(row: any): CmsScenario {
  return {
    id: row.id,
    worldId: row.worldId,
    locationId: row.locationId,
    title: row.title,
    narrative: row.narrative ?? "",
    goal: row.goal ?? "",
    npcIds: parseJson(row.npcIdsJson, []),
    questIds: parseJson(row.questIdsJson, []),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapNpc(row: any, dialogue?: any): CmsNpc {
  const d: any = dialogue;
  return {
    id: row.id,
    worldId: row.worldId,
    name: row.name,
    role: row.role ?? "",
    avatar: row.avatar ?? "🙂",
    personality: row.personality ?? "",
    dialogue: d
      ? {
          id: d.id,
          npcId: d.npcId,
          lines: parseJson(d.linesJson, []),
          responses: parseJson(d.responsesJson, []),
        }
      : {
          id: `dlg-${row.id}`,
          npcId: row.id,
          lines: [],
          responses: [],
        },
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapDialogue(row: any): CmsDialogue {
  return {
    id: row.id,
    worldId: row.worldId,
    npcId: row.npcId,
    scenarioId: row.scenarioId ?? null,
    lines: parseJson(row.linesJson, []),
    responses: parseJson(row.responsesJson, []),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapQuest(row: any): CmsQuest {
  return {
    id: row.id,
    worldId: row.worldId,
    locationId: row.locationId,
    scenarioId: row.scenarioId,
    type: row.type,
    order: row.order ?? 0,
    title: row.title,
    description: row.description ?? "",
    story: row.story ?? "",
    requirements: parseJson(row.requirementsJson, []),
    objectives: [],
    reward: parseJson(row.rewardJson, { exp: 0 }),
    contentStatus: (row.contentStatus ?? "draft") as ContentStatus,
    activityIds: parseJson(row.activityIdsJson, []),
    challengeConfig: parseJson(row.challengeConfigJson, null),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapObjective(row: any): CmsObjective {
  return {
    id: row.id,
    worldId: row.worldId,
    questId: row.questId,
    text: row.text,
    required: Boolean(row.required),
    targetActivityId: row.targetActivityId ?? undefined,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapActivity(row: any): CmsActivity {
  return {
    id: row.id,
    worldId: row.worldId,
    questId: row.questId,
    objectiveId: row.objectiveId,
    kind: row.kind,
    title: row.title,
    prompt: row.prompt,
    xp: row.xp ?? 0,
    payload: parseJson(row.payloadJson, {}),
    feedbackCorrect: row.feedbackCorrect ?? "Correct!",
    feedbackWrong: row.feedbackWrong ?? "Try again.",
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  } as CmsActivity;
}

export async function listCmsWorlds(): Promise<CmsWorld[]> {
  const rows = await db.select().from(cmsWorlds).orderBy(asc(cmsWorlds.order)).all();
  return rows.map(mapWorld);
}

export async function getCmsWorldById(worldId: string): Promise<CmsWorld | null> {
  const row = await db
    .select()
    .from(cmsWorlds)
    .where(eq(cmsWorlds.id, worldId))
    .get();
  return row ? mapWorld(row) : null;
}

export async function getCmsWorldAggregate(
  worldId: string,
): Promise<CmsWorldAggregate | null> {
  const world = await getCmsWorldById(worldId);
  if (!world) return null;

  const regions = (await db
    .select()
    .from(cmsWorldRegions)
    .where(eq(cmsWorldRegions.worldId, worldId))
    .orderBy(asc(cmsWorldRegions.order))
    .all()).map(mapRegion);

  const locations = (await db
    .select()
    .from(cmsWorldLocations)
    .where(eq(cmsWorldLocations.worldId, worldId))
    .orderBy(asc(cmsWorldLocations.order))
    .all()).map(mapLocation);

  const scenarios = (await db
    .select()
    .from(cmsWorldScenarios)
    .where(eq(cmsWorldScenarios.worldId, worldId))
    .all()).map(mapScenario);

  const dialogueRows = await db
    .select()
    .from(cmsWorldDialogues)
    .where(eq(cmsWorldDialogues.worldId, worldId))
    .all();
  const dialogues = dialogueRows.map(mapDialogue);
  const dialogueByNpc = new Map(
    dialogues.map((d: CmsDialogue) => [d.npcId, d]),
  );

  const npcs = (await db
    .select()
    .from(cmsWorldNpcs)
    .where(eq(cmsWorldNpcs.worldId, worldId))
    .all()).map((row: any) => mapNpc(row, dialogueByNpc.get(row.id)));

  const objectiveRows = (await db
    .select()
    .from(cmsWorldObjectives)
    .where(eq(cmsWorldObjectives.worldId, worldId))
    .orderBy(asc(cmsWorldObjectives.order))
    .all()).map(mapObjective);
  const objectivesByQuest = new Map<string, CmsObjective[]>();
  for (const o of objectiveRows) {
    const arr = objectivesByQuest.get(o.questId) ?? [];
    arr.push(o);
    objectivesByQuest.set(o.questId, arr);
  }

  const quests = (await db
    .select()
    .from(cmsWorldQuests)
    .where(eq(cmsWorldQuests.worldId, worldId))
    .orderBy(asc(cmsWorldQuests.order))
    .all()).map((row: any) => {
      const q = mapQuest(row);
      q.objectives = objectivesByQuest.get(q.id) ?? [];
      return q;
    });

  const activities = (await db
    .select()
    .from(cmsWorldActivities)
    .where(eq(cmsWorldActivities.worldId, worldId))
    .all()).map(mapActivity);

  return {
    world,
    regions,
    locations,
    scenarios,
    npcs,
    dialogues,
    quests,
    objectives: objectiveRows,
    activities,
  };
}

export async function createCmsWorld(input: {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  theme?: string;
  description?: string;
  coverGradient?: string;
  coverAccent?: string;
  icon?: string;
  order?: number;
  totalExp?: number;
  unlockRequirements?: unknown[];
  completionRequirements?: unknown[];
  createdBy?: string | null;
}) {
  const t = now();
  await db.insert(cmsWorlds)
    .values({
      id: input.id,
      slug: input.slug,
      name: input.name,
      subtitle: input.subtitle ?? "",
      theme: input.theme ?? "default",
      description: input.description ?? "",
      coverGradient: input.coverGradient ?? "from-[#4f46e5]/20 to-[#f5f7fb]",
      coverAccent: input.coverAccent ?? "#4f46e5",
      icon: input.icon ?? "🌍",
      order: input.order ?? 0,
      totalExp: input.totalExp ?? 0,
      unlockRequirementsJson: JSON.stringify(input.unlockRequirements ?? []),
      completionRequirementsJson: JSON.stringify(
        input.completionRequirements ?? [],
      ),
      contentStatus: "draft",
      createdBy: input.createdBy ?? null,
      updatedBy: input.createdBy ?? null,
      createdAt: t,
      updatedAt: t,
    })
    .run();
  return getCmsWorldById(input.id);
}

export async function updateCmsWorld(
  worldId: string,
  patch: Record<string, unknown>,
) {
  const t = now();
  const current = await db
    .select()
    .from(cmsWorlds)
    .where(eq(cmsWorlds.id, worldId))
    .get();
  if (!current) return null;
  const values: any = { updatedAt: t };
  if (patch.slug !== undefined) values.slug = patch.slug;
  if (patch.name !== undefined) values.name = patch.name;
  if (patch.subtitle !== undefined) values.subtitle = patch.subtitle;
  if (patch.theme !== undefined) values.theme = patch.theme;
  if (patch.description !== undefined) values.description = patch.description;
  if (patch.coverGradient !== undefined)
    values.coverGradient = patch.coverGradient;
  if (patch.coverAccent !== undefined) values.coverAccent = patch.coverAccent;
  if (patch.icon !== undefined) values.icon = patch.icon;
  if (patch.mapImageUrl !== undefined) values.mapImageUrl = patch.mapImageUrl;
  if (patch.order !== undefined) values.order = patch.order;
  if (patch.totalExp !== undefined) values.totalExp = patch.totalExp;
  if (patch.unlockRequirements !== undefined)
    values.unlockRequirementsJson = JSON.stringify(patch.unlockRequirements);
  if (patch.completionRequirements !== undefined)
    values.completionRequirementsJson = JSON.stringify(
      patch.completionRequirements,
    );
  if (patch.contentStatus !== undefined)
    values.contentStatus = patch.contentStatus;
  if (patch.publishedAt !== undefined)
    values.publishedAt = patch.publishedAt
      ? new Date(String(patch.publishedAt))
      : null;
  if (patch.updatedBy !== undefined) values.updatedBy = patch.updatedBy;

  await db.update(cmsWorlds).set(values).where(eq(cmsWorlds.id, worldId)).run();
  return await getCmsWorldById(worldId);
}

export async function deleteCmsWorld(worldId: string) {
  await db.delete(cmsWorlds).where(eq(cmsWorlds.id, worldId)).run();
}

async function upsertById(table: any, id: string, values: any, whereEq: any) {
  const existing = await db.select().from(table).where(whereEq).get();
  if (existing) {
    await db.update(table).set(values).where(whereEq).run();
  } else {
    await db.insert(table)
      .values({ id, ...values })
      .run();
  }
}

export async function saveCmsRegions(worldId: string, regions: CmsRegion[]) {
  const t = now();
  const existing = await db
    .select({ id: cmsWorldRegions.id })
    .from(cmsWorldRegions)
    .where(eq(cmsWorldRegions.worldId, worldId))
    .all();
  const keep = new Set(regions.map((r) => r.id));
  for (const row of existing) {
    if (!keep.has(row.id)) {
      await db.delete(cmsWorldRegions).where(eq(cmsWorldRegions.id, row.id)).run();
    }
  }
  for (const r of regions) {
    await upsertById(
      cmsWorldRegions,
      r.id,
      {
        worldId,
        order: r.order,
        name: r.name,
        description: r.description ?? "",
        mapX: r.mapX ?? null,
        mapY: r.mapY ?? null,
        createdAt: r.createdAt ? new Date(r.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldRegions.id, r.id),
    );
  }
}

export async function saveCmsLocations(worldId: string, locations: CmsLocation[]) {
  const t = now();
  const existing = await db
    .select({ id: cmsWorldLocations.id })
    .from(cmsWorldLocations)
    .where(eq(cmsWorldLocations.worldId, worldId))
    .all();
  const keep = new Set(locations.map((l) => l.id));
  for (const row of existing) {
    if (!keep.has(row.id))
      await db.delete(cmsWorldLocations)
        .where(eq(cmsWorldLocations.id, row.id))
        .run();
  }
  for (const l of locations) {
    await upsertById(
      cmsWorldLocations,
      l.id,
      {
        worldId,
        regionId: l.regionId,
        order: l.order,
        name: l.name,
        description: l.description ?? "",
        sceneEmoji: l.sceneEmoji ?? "📍",
        sceneGradient:
          l.sceneGradient ?? "from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]",
        backgroundImageUrl: l.backgroundImageUrl ?? null,
        mapX: l.mapX ?? null,
        mapY: l.mapY ?? null,
        createdAt: l.createdAt ? new Date(l.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldLocations.id, l.id),
    );
  }
}

export async function saveCmsScenarios(worldId: string, scenarios: CmsScenario[]) {
  const t = now();
  const existing = await db
    .select({ id: cmsWorldScenarios.id })
    .from(cmsWorldScenarios)
    .where(eq(cmsWorldScenarios.worldId, worldId))
    .all();
  const keep = new Set(scenarios.map((s) => s.id));
  for (const row of existing) {
    if (!keep.has(row.id))
      await db.delete(cmsWorldScenarios)
        .where(eq(cmsWorldScenarios.id, row.id))
        .run();
  }
  for (const s of scenarios) {
    await upsertById(
      cmsWorldScenarios,
      s.id,
      {
        worldId,
        locationId: s.locationId,
        title: s.title,
        narrative: s.narrative ?? "",
        goal: s.goal ?? "",
        npcIdsJson: JSON.stringify(s.npcIds ?? []),
        questIdsJson: JSON.stringify(s.questIds ?? []),
        createdAt: s.createdAt ? new Date(s.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldScenarios.id, s.id),
    );
  }
}

export async function saveCmsNpcsAndDialogues(worldId: string, npcs: CmsNpc[]) {
  const t = now();
  const existingNpcs = await db
    .select({ id: cmsWorldNpcs.id })
    .from(cmsWorldNpcs)
    .where(eq(cmsWorldNpcs.worldId, worldId))
    .all();
  const keep = new Set(npcs.map((n) => n.id));
  for (const row of existingNpcs) {
    if (!keep.has(row.id))
      await db.delete(cmsWorldNpcs).where(eq(cmsWorldNpcs.id, row.id)).run();
  }
  for (const n of npcs) {
    await upsertById(
      cmsWorldNpcs,
      n.id,
      {
        worldId,
        name: n.name,
        role: n.role ?? "",
        avatar: n.avatar ?? "🙂",
        personality: n.personality ?? "",
        createdAt: n.createdAt ? new Date(n.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldNpcs.id, n.id),
    );

    const dlg = n.dialogue;
    await upsertById(
      cmsWorldDialogues,
      dlg.id,
      {
        worldId,
        npcId: n.id,
        scenarioId: (dlg as any).scenarioId ?? null,
        linesJson: JSON.stringify(dlg.lines ?? []),
        responsesJson: JSON.stringify(dlg.responses ?? []),
        createdAt: (dlg as any).createdAt
          ? new Date((dlg as any).createdAt)
          : t,
        updatedAt: t,
      },
      eq(cmsWorldDialogues.id, dlg.id),
    );
  }
  // clean dialogues for deleted npcs handled by cascade; clean orphan dialogues
  const allDialogues = await db
    .select({ id: cmsWorldDialogues.id, npcId: cmsWorldDialogues.npcId })
    .from(cmsWorldDialogues)
    .where(eq(cmsWorldDialogues.worldId, worldId))
    .all();
  for (const d of allDialogues) {
    if (!keep.has(d.npcId))
      await db.delete(cmsWorldDialogues).where(eq(cmsWorldDialogues.id, d.id)).run();
  }
}

export async function saveCmsQuestsObjectivesActivities(
  worldId: string,
  quests: CmsQuest[],
  objectives: CmsObjective[],
  activities: CmsActivity[],
) {
  const t = now();

  const existingQuests = await db
    .select({ id: cmsWorldQuests.id })
    .from(cmsWorldQuests)
    .where(eq(cmsWorldQuests.worldId, worldId))
    .all();
  const keepQuests = new Set(quests.map((q) => q.id));
  for (const row of existingQuests)
    if (!keepQuests.has(row.id))
      await db.delete(cmsWorldQuests).where(eq(cmsWorldQuests.id, row.id)).run();
  for (const q of quests) {
    await upsertById(
      cmsWorldQuests,
      q.id,
      {
        worldId,
        locationId: q.locationId,
        scenarioId: q.scenarioId,
        type: q.type,
        order: q.order ?? 0,
        title: q.title,
        description: q.description ?? "",
        story: q.story ?? "",
        requirementsJson: JSON.stringify(q.requirements ?? []),
        rewardJson: JSON.stringify(q.reward ?? { exp: 0 }),
        activityIdsJson: JSON.stringify(q.activityIds ?? []),
        challengeConfigJson: q.challengeConfig
          ? JSON.stringify(q.challengeConfig)
          : null,
        contentStatus: q.contentStatus ?? "draft",
        createdAt: q.createdAt ? new Date(q.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldQuests.id, q.id),
    );
  }

  const existingObjectives = await db
    .select({ id: cmsWorldObjectives.id })
    .from(cmsWorldObjectives)
    .where(eq(cmsWorldObjectives.worldId, worldId))
    .all();
  const keepObj = new Set(objectives.map((o) => o.id));
  for (const row of existingObjectives)
    if (!keepObj.has(row.id))
      await db.delete(cmsWorldObjectives)
        .where(eq(cmsWorldObjectives.id, row.id))
        .run();
  for (const [idx, o] of objectives.entries()) {
    await upsertById(
      cmsWorldObjectives,
      o.id,
      {
        worldId,
        questId: o.questId,
        order: idx,
        text: o.text,
        required: o.required ?? true,
        targetActivityId: o.targetActivityId ?? null,
        createdAt: o.createdAt ? new Date(o.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldObjectives.id, o.id),
    );
  }

  const existingActivities = await db
    .select({ id: cmsWorldActivities.id })
    .from(cmsWorldActivities)
    .where(eq(cmsWorldActivities.worldId, worldId))
    .all();
  const keepAct = new Set(activities.map((a) => a.id));
  for (const row of existingActivities)
    if (!keepAct.has(row.id))
      await db.delete(cmsWorldActivities)
        .where(eq(cmsWorldActivities.id, row.id))
        .run();
  for (const a of activities) {
    await upsertById(
      cmsWorldActivities,
      a.id,
      {
        worldId,
        questId: a.questId,
        objectiveId: a.objectiveId,
        kind: a.kind,
        title: a.title,
        prompt: a.prompt,
        xp: a.xp ?? 0,
        payloadJson: JSON.stringify((a as any).payload ?? {}),
        feedbackCorrect: a.feedbackCorrect ?? "Correct!",
        feedbackWrong: a.feedbackWrong ?? "Try again.",
        createdAt: a.createdAt ? new Date(a.createdAt) : t,
        updatedAt: t,
      },
      eq(cmsWorldActivities.id, a.id),
    );
  }
}

export async function setCmsWorldStatus(
  worldId: string,
  status: ContentStatus,
  actorId?: string | null,
) {
  const patch: Record<string, unknown> = {
    contentStatus: status,
    updatedBy: actorId ?? null,
  };
  if (status === "published") patch.publishedAt = new Date().toISOString();
  return await updateCmsWorld(worldId, patch);
}

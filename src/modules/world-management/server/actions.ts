"use server";

import { revalidatePath } from "next/cache";
import {
  createCmsWorld,
  deleteCmsWorld,
  getCmsWorldAggregate,
  getCmsWorldById,
  listCmsWorlds,
  saveCmsLocations,
  saveCmsNpcsAndDialogues,
  saveCmsQuestsObjectivesActivities,
  saveCmsRegions,
  saveCmsScenarios,
  setCmsWorldStatus,
  updateCmsWorld,
} from "@/db/repositories/world-cms.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";
import {
  activitySchema,
  locationSchema,
  npcSchema,
  questSchema,
  regionSchema,
  scenarioSchema,
  worldGeneralSchema,
} from "../schemas/world-cms.schema";
import type {
  CmsActivity,
  CmsLocation,
  CmsNpc,
  CmsObjective,
  CmsQuest,
  CmsRegion,
  CmsScenario,
} from "../types/cms";
import { validateWorldForPublish } from "./publish";

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

export async function listWorldsAdminAction() {
  try {
    await requireAdmin();
    return await listCmsWorlds();
  } catch (error) {
    console.error("[world-management] listWorldsAdminAction failed:", error);
    throw error;
  }
}

export async function getWorldAdminAction(worldId: string) {
  try {
    await requireAdmin();
    return await getCmsWorldAggregate(worldId);
  } catch (error) {
    console.error("[world-management] getWorldAdminAction failed:", error);
    throw error;
  }
}

export async function createWorldAdminAction(input: unknown) {
  try {
    const admin = await requireAdmin();
    const parsed = worldGeneralSchema.parse(input);
    const world = await createCmsWorld({
      id: newId("world"),
      ...parsed,
      createdBy: admin.id,
    });
    revalidatePath("/admin/worlds");
    return world;
  } catch (error) {
    console.error("[world-management] createWorldAdminAction failed:", error);
    throw error;
  }
}

export async function updateWorldGeneralAdminAction(
  worldId: string,
  input: unknown,
) {
  const admin = await requireAdmin();
  const parsed = worldGeneralSchema.parse(input);
  const world = await updateCmsWorld(worldId, {
    ...parsed,
    updatedBy: admin.id,
  });
  revalidatePath("/admin/worlds");
  revalidatePath(`/admin/worlds/${worldId}`);
  return world;
}

export async function deleteWorldAdminAction(worldId: string) {
  await requireAdmin();
  await deleteCmsWorld(worldId);
  revalidatePath("/admin/worlds");
  return { ok: true };
}

export async function saveRegionsAdminAction(worldId: string, input: unknown) {
  const admin = await requireAdmin();
  const arr = Array.isArray(input) ? input : [];
  const regions: CmsRegion[] = arr.map((r: any, idx: number) => {
    const p = regionSchema.parse(r);
    return {
      id: String(r.id || newId("region")),
      worldId,
      order: p.order ?? idx,
      name: p.name,
      description: p.description ?? "",
      mapX: p.mapX ?? null,
      mapY: p.mapY ?? null,
      createdAt: r.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
  await saveCmsRegions(worldId, regions);
  await updateCmsWorld(worldId, { updatedBy: admin.id });
  revalidatePath(`/admin/worlds/${worldId}`);
  return regions;
}

export async function saveLocationsAdminAction(
  worldId: string,
  input: unknown,
) {
  const admin = await requireAdmin();
  const arr = Array.isArray(input) ? input : [];
  const locations: CmsLocation[] = arr.map((l: any, idx: number) => {
    const p = locationSchema.parse(l);
    return {
      id: String(l.id || newId("loc")),
      worldId,
      regionId: p.regionId,
      order: p.order ?? idx,
      name: p.name,
      description: p.description ?? "",
      sceneEmoji: p.sceneEmoji ?? "📍",
      sceneGradient:
        p.sceneGradient ?? "from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]",
      backgroundImageUrl: p.backgroundImageUrl ?? null,
      mapX: p.mapX ?? null,
      mapY: p.mapY ?? null,
      createdAt: l.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
  await saveCmsLocations(worldId, locations);
  await updateCmsWorld(worldId, { updatedBy: admin.id });
  revalidatePath(`/admin/worlds/${worldId}`);
  return locations;
}

export async function saveScenariosAdminAction(
  worldId: string,
  input: unknown,
) {
  const admin = await requireAdmin();
  const arr = Array.isArray(input) ? input : [];
  const scenarios: CmsScenario[] = arr.map((s: any) => {
    const p = scenarioSchema.parse(s);
    return {
      id: String(s.id || newId("sc")),
      worldId,
      locationId: p.locationId,
      title: p.title,
      narrative: p.narrative ?? "",
      goal: p.goal ?? "",
      npcIds: p.npcIds ?? [],
      questIds: p.questIds ?? [],
      createdAt: s.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
  await saveCmsScenarios(worldId, scenarios);
  await updateCmsWorld(worldId, { updatedBy: admin.id });
  revalidatePath(`/admin/worlds/${worldId}`);
  return scenarios;
}

export async function saveNpcsAdminAction(worldId: string, input: unknown) {
  const admin = await requireAdmin();
  const arr = Array.isArray(input) ? input : [];
  const npcs: CmsNpc[] = arr.map((n: any) => {
    const p = npcSchema.parse(n);
    return {
      id: String(n.id || newId("npc")),
      worldId,
      name: p.name,
      role: p.role ?? "",
      avatar: p.avatar ?? "🙂",
      personality: p.personality ?? "",
      dialogue: {
        ...p.dialogue,
        id: String(p.dialogue.id || newId("dlg")),
        npcId: String(n.id || ""),
      },
      createdAt: n.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as CmsNpc;
  });
  // fix npcId in dialogue after id assignment
  for (const npc of npcs) {
    npc.dialogue.npcId = npc.id;
  }
  await saveCmsNpcsAndDialogues(worldId, npcs);
  await updateCmsWorld(worldId, { updatedBy: admin.id });
  revalidatePath(`/admin/worlds/${worldId}`);
  return npcs;
}

export async function saveQuestsAdminAction(worldId: string, input: unknown) {
  const admin = await requireAdmin();
  const payload = (input ?? {}) as any;
  const questsIn = Array.isArray(payload.quests) ? payload.quests : [];
  const activitiesIn = Array.isArray(payload.activities)
    ? payload.activities
    : [];

  const quests: CmsQuest[] = [];
  const objectives: CmsObjective[] = [];

  for (const [idx, q] of questsIn.entries()) {
    const p = questSchema.parse(q);
    const questId = String(q.id || newId("quest"));
    const qObjectives: CmsObjective[] = (p.objectives ?? []).map(
      (o: any, oIdx: number) => ({
        id: String(o.id || newId("obj")),
        worldId,
        questId,
        text: o.text,
        required: o.required ?? true,
        targetActivityId: o.targetActivityId || undefined,
        createdAt: q.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
    );
    objectives.push(...qObjectives);
    quests.push({
      id: questId,
      worldId,
      locationId: p.locationId,
      scenarioId: p.scenarioId,
      type: p.type,
      order: p.order ?? idx,
      title: p.title,
      description: p.description ?? "",
      story: p.story ?? "",
      requirements: p.requirements ?? [],
      objectives: qObjectives,
      reward: p.reward ?? { exp: 0 },
      contentStatus: (q.contentStatus ?? "draft") as any,
      activityIds: p.activityIds ?? [],
      challengeConfig: p.challengeConfig ?? null,
      createdAt: q.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  const activities: CmsActivity[] = activitiesIn.map((a: any) => {
    const p = activitySchema.parse(a);
    return {
      ...p,
      id: String(a.id || p.id || newId("act")),
      worldId,
      createdAt: a.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as CmsActivity;
  });

  await saveCmsQuestsObjectivesActivities(
    worldId,
    quests,
    objectives,
    activities,
  );
  await updateCmsWorld(worldId, { updatedBy: admin.id });
  revalidatePath(`/admin/worlds/${worldId}`);
  return { quests, objectives, activities };
}

export async function validateWorldPublishAdminAction(worldId: string) {
  try {
    await requireAdmin();
    const aggregate = await getCmsWorldAggregate(worldId);
    if (!aggregate) throw new Error("World not found");
    return validateWorldForPublish(aggregate);
  } catch (error) {
    console.error(
      "[world-management] validateWorldPublishAdminAction failed:",
      error,
    );
    throw error;
  }
}

export async function publishWorldAdminAction(worldId: string) {
  try {
    const admin = await requireAdmin();
    const aggregate = await getCmsWorldAggregate(worldId);
    if (!aggregate) throw new Error("World not found");
    const result = validateWorldForPublish(aggregate);
    if (!result.ok) {
      return { ok: false, issues: result.issues };
    }
    await setCmsWorldStatus(worldId, "published", admin.id);
    revalidatePath("/admin/worlds");
    revalidatePath(`/admin/worlds/${worldId}`);
    return { ok: true, issues: result.issues };
  } catch (error) {
    console.error("[world-management] publishWorldAdminAction failed:", error);
    throw error;
  }
}

export async function setWorldContentStatusAdminAction(
  worldId: string,
  status: "draft" | "preview" | "published" | "archived",
) {
  try {
    const admin = await requireAdmin();
    if (status === "published") {
      return publishWorldAdminAction(worldId);
    }
    await setCmsWorldStatus(worldId, status, admin.id);
    revalidatePath("/admin/worlds");
    revalidatePath(`/admin/worlds/${worldId}`);
    return { ok: true, issues: [] };
  } catch (error) {
    console.error(
      "[world-management] setWorldContentStatusAdminAction failed:",
      error,
    );
    throw error;
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  adminCreateRoadmap,
  adminDeleteRoadmap,
  adminDeleteRoadmapNode,
  adminListRoadmapsMeta,
  adminReplaceRoadmapEdges,
  adminReplaceRoadmapPrerequisites,
  adminUpdateRoadmap,
  adminUpsertRoadmapNode,
  getRoadmapById,
} from "@/db/repositories/roadmaps.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

const roadmapIdSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-zA-Z0-9_-]+$/, "ID hanya boleh huruf, angka, - dan _");

const createRoadmapSchema = z.object({
  id: roadmapIdSchema,
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  sortOrder: z.number().int().min(0).max(9999),
  worldCategoryId: z.string().min(1).nullable().optional(),
  silabusJson: z.string().max(200000).nullable().optional(),
});

const updateRoadmapSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(2000).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  worldCategoryId: z.string().min(1).nullable().optional(),
  silabusJson: z.string().max(200000).nullable().optional(),
});

const nodeInputSchema = z.object({
  id: roadmapIdSchema,
  roadmapId: roadmapIdSchema,
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(4000),
  category: z.enum([
    "foundation",
    "vocabulary",
    "grammar",
    "practice",
    "assessment",
    "milestone",
  ]),
  estimatedDuration: z.string().min(1).max(60),
  lessonKind: z.enum(["lesson", "practice", "assessment"]).nullable().optional(),
  lessonLabel: z.string().max(120).nullable().optional(),
  lessonHref: z.string().max(500).nullable().optional(),
  posX: z.number().min(-100000).max(100000),
  posY: z.number().min(-100000).max(100000),
  sortOrder: z.number().int().min(0).max(99999),
});

const edgeInputSchema = z.object({
  id: z.string().min(1).max(160),
  roadmapId: roadmapIdSchema,
  sourceNodeId: roadmapIdSchema,
  targetNodeId: roadmapIdSchema,
  kind: z.enum(["main", "branch"]),
});

export async function adminListRoadmapsAction() {
  await requireAdmin();
  return adminListRoadmapsMeta();
}

export async function adminGetRoadmapAction(roadmapId: string) {
  await requireAdmin();
  const id = z.string().min(1).parse(roadmapId);
  const roadmap = await getRoadmapById(id);
  if (!roadmap) throw new Error("Roadmap tidak ditemukan");
  return roadmap;
}

export async function adminCreateRoadmapAction(input: unknown) {
  await requireAdmin();
  const parsed = createRoadmapSchema.parse(input);
  await adminCreateRoadmap({
    id: parsed.id,
    title: parsed.title,
    description: parsed.description,
    sortOrder: parsed.sortOrder,
    worldCategoryId: parsed.worldCategoryId ?? null,
    silabusJson: parsed.silabusJson ?? null,
  });
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminUpdateRoadmapAction(roadmapId: string, input: unknown) {
  await requireAdmin();
  const id = roadmapIdSchema.parse(roadmapId);
  const parsed = updateRoadmapSchema.parse(input);
  await adminUpdateRoadmap(id, parsed);
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath(`/admin/roadmaps-builder/${id}`);
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminDeleteRoadmapAction(roadmapId: string) {
  await requireAdmin();
  const id = roadmapIdSchema.parse(roadmapId);
  await adminDeleteRoadmap(id);
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminUpsertNodeAction(input: unknown) {
  await requireAdmin();
  const parsed = nodeInputSchema.parse(input);
  await adminUpsertRoadmapNode({
    id: parsed.id,
    roadmapId: parsed.roadmapId,
    title: parsed.title,
    description: parsed.description,
    category: parsed.category,
    estimatedDuration: parsed.estimatedDuration,
    lessonKind: parsed.lessonKind ?? null,
    lessonLabel: parsed.lessonLabel ?? null,
    lessonHref: parsed.lessonHref ?? null,
    posX: parsed.posX,
    posY: parsed.posY,
    sortOrder: parsed.sortOrder,
  });
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath(`/admin/roadmaps-builder/${parsed.roadmapId}`);
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminDeleteNodeAction(roadmapId: string, nodeId: string) {
  await requireAdmin();
  const rid = roadmapIdSchema.parse(roadmapId);
  const nid = roadmapIdSchema.parse(nodeId);
  await adminDeleteRoadmapNode(nid);
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath(`/admin/roadmaps-builder/${rid}`);
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminReplacePrerequisitesAction(
  roadmapId: string,
  nodeId: string,
  prerequisiteNodeIds: string[],
) {
  await requireAdmin();
  const rid = roadmapIdSchema.parse(roadmapId);
  const nid = roadmapIdSchema.parse(nodeId);
  const ids = z.array(roadmapIdSchema).parse(prerequisiteNodeIds);
  await adminReplaceRoadmapPrerequisites(nid, ids);
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath(`/admin/roadmaps-builder/${rid}`);
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

export async function adminReplaceEdgesAction(roadmapId: string, edges: unknown) {
  await requireAdmin();
  const rid = roadmapIdSchema.parse(roadmapId);
  const parsed = z.array(edgeInputSchema).parse(edges);
  // ensure all edges belong to roadmapId
  for (const e of parsed) {
    if (e.roadmapId !== rid) throw new Error("Edge roadmapId mismatch");
    if (e.sourceNodeId === e.targetNodeId) throw new Error("Edge cannot self-loop");
  }
  await adminReplaceRoadmapEdges(
    rid,
    parsed.map((e) => ({
      id: e.id,
      roadmapId: e.roadmapId,
      sourceNodeId: e.sourceNodeId,
      targetNodeId: e.targetNodeId,
      kind: e.kind,
    })),
  );
  revalidatePath("/admin/roadmaps-builder");
  revalidatePath(`/admin/roadmaps-builder/${rid}`);
  revalidatePath("/dashboard/roadmaps");
  return { ok: true as const };
}

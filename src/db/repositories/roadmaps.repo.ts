import { asc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type {
  RoadmapDef,
  RoadmapEdgeDef,
  RoadmapNodeDef,
} from "@/modules/roadmaps/types/roadmap";
import { db } from "../index";
import {
  roadmapEdges,
  roadmapNodePrerequisites,
  roadmapNodes,
  roadmaps,
} from "../schema";

async function assembleRoadmap(roadmapRow: typeof roadmaps.$inferSelect): Promise<RoadmapDef> {
  const nodeRows = await db
    .select()
    .from(roadmapNodes)
    .where(eq(roadmapNodes.roadmapId, roadmapRow.id))
    .orderBy(asc(roadmapNodes.sortOrder))
    .all();

  const edgeRows = await db
    .select()
    .from(roadmapEdges)
    .where(eq(roadmapEdges.roadmapId, roadmapRow.id))
    .all();

  const nodes: RoadmapNodeDef[] = await Promise.all(
    nodeRows.map(async (n: any) => {
      const prereqs = await db
        .select()
        .from(roadmapNodePrerequisites)
        .where(eq(roadmapNodePrerequisites.nodeId, n.id))
        .all();

      const node: RoadmapNodeDef = {
        id: n.id,
        title: n.title,
        description: n.description,
        category: n.category as RoadmapNodeDef["category"],
        estimatedDuration: n.estimatedDuration,
        prerequisiteIds: prereqs.map((p: any) => p.prerequisiteNodeId),
        position: { x: n.posX, y: n.posY },
      };

      if (n.lessonKind && n.lessonLabel) {
        node.lessonInfo = {
          kind: n.lessonKind as "lesson" | "practice" | "assessment",
          label: n.lessonLabel,
          ...(n.lessonHref ? { href: n.lessonHref } : {}),
        };
      }

      return node;
    }),
  );

  const edges: RoadmapEdgeDef[] = edgeRows.map((e: any) => ({
    id: e.id,
    source: e.sourceNodeId,
    target: e.targetNodeId,
    ...((e.kind as "main" | "branch") !== "main"
      ? { kind: e.kind as "main" | "branch" }
      : {}),
  }));

  let silabus: RoadmapDef["silabus"];
  if (roadmapRow.silabusJson) {
    try {
      silabus = JSON.parse(roadmapRow.silabusJson) as RoadmapDef["silabus"];
    } catch {
      silabus = undefined;
    }
  }

  return {
    id: roadmapRow.id,
    title: roadmapRow.title,
    description: roadmapRow.description,
    nodes,
    edges,
    ...(silabus ? { silabus } : {}),
    ...(roadmapRow.worldCategoryId
      ? { worldCategoryId: roadmapRow.worldCategoryId }
      : {}),
  };
}

export async function listRoadmaps(): Promise<RoadmapDef[]> {
  "use cache";
  cacheTag("roadmaps");
  cacheLife("minutes");
  const rows = await db
    .select()
    .from(roadmaps)
    .orderBy(asc(roadmaps.sortOrder))
    .all();
  return Promise.all(rows.map(assembleRoadmap));
}

export async function getRoadmapById(id: string): Promise<RoadmapDef | undefined> {
  const row = await db.select().from(roadmaps).where(eq(roadmaps.id, id)).get();
  return row ? assembleRoadmap(row) : undefined;
}

export async function getDefaultRoadmapId(): Promise<string> {
  "use cache";
  cacheTag("roadmaps");
  cacheLife("minutes");
  const row = await db.select().from(roadmaps).orderBy(asc(roadmaps.sortOrder)).get();
  return row?.id ?? "mandarin-beginner-foundation";
}

export type AdminRoadmapListItem = {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
  worldCategoryId: string | null;
  hasSilabus: boolean;
  nodeCount: number;
  edgeCount: number;
};

export async function adminListRoadmapsMeta(): Promise<AdminRoadmapListItem[]> {
  const rows = await db
    .select()
    .from(roadmaps)
    .orderBy(asc(roadmaps.sortOrder))
    .all();

  const result: AdminRoadmapListItem[] = [];
  for (const r of rows) {
    const nodeCountRow = await db
      .select({ count: sql<number>`count(*)` })
      .from(roadmapNodes)
      .where(eq(roadmapNodes.roadmapId, r.id))
      .get();
    const edgeCountRow = await db
      .select({ count: sql<number>`count(*)` })
      .from(roadmapEdges)
      .where(eq(roadmapEdges.roadmapId, r.id))
      .get();
    result.push({
      id: r.id,
      title: r.title,
      description: r.description,
      sortOrder: r.sortOrder,
      worldCategoryId: r.worldCategoryId ?? null,
      hasSilabus: Boolean(r.silabusJson),
      nodeCount: Number(nodeCountRow?.count ?? 0),
      edgeCount: Number(edgeCountRow?.count ?? 0),
    });
  }
  return result;
}

export async function adminCreateRoadmap(input: {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
  worldCategoryId?: string | null;
  silabusJson?: string | null;
}) {
  await db
    .insert(roadmaps)
    .values({
      id: input.id,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder,
      worldCategoryId: input.worldCategoryId ?? null,
      silabusJson: input.silabusJson ?? null,
    })
    .run();
}

export async function adminUpdateRoadmap(
  id: string,
  input: {
    title?: string;
    description?: string;
    sortOrder?: number;
    worldCategoryId?: string | null;
    silabusJson?: string | null;
  },
) {
  const set: Partial<typeof roadmaps.$inferInsert> = {};
  if (input.title !== undefined) set.title = input.title;
  if (input.description !== undefined) set.description = input.description;
  if (input.sortOrder !== undefined) set.sortOrder = input.sortOrder;
  if (input.worldCategoryId !== undefined)
    set.worldCategoryId = input.worldCategoryId;
  if (input.silabusJson !== undefined) set.silabusJson = input.silabusJson;
  if (Object.keys(set).length === 0) return;
  await db.update(roadmaps).set(set).where(eq(roadmaps.id, id)).run();
}

export async function adminDeleteRoadmap(id: string) {
  await db.delete(roadmaps).where(eq(roadmaps.id, id)).run();
}

export type AdminNodeInput = {
  id: string;
  roadmapId: string;
  title: string;
  description: string;
  category: string;
  estimatedDuration: string;
  lessonKind?: "lesson" | "practice" | "assessment" | null;
  lessonLabel?: string | null;
  lessonHref?: string | null;
  posX: number;
  posY: number;
  sortOrder: number;
};

export async function adminUpsertRoadmapNode(input: AdminNodeInput) {
  await db
    .insert(roadmapNodes)
    .values({
      id: input.id,
      roadmapId: input.roadmapId,
      title: input.title,
      description: input.description,
      category: input.category,
      estimatedDuration: input.estimatedDuration,
      lessonKind: input.lessonKind ?? null,
      lessonLabel: input.lessonLabel ?? null,
      lessonHref: input.lessonHref ?? null,
      posX: input.posX,
      posY: input.posY,
      sortOrder: input.sortOrder,
    })
    .onConflictDoUpdate({
      target: roadmapNodes.id,
      set: {
        roadmapId: input.roadmapId,
        title: input.title,
        description: input.description,
        category: input.category,
        estimatedDuration: input.estimatedDuration,
        lessonKind: input.lessonKind ?? null,
        lessonLabel: input.lessonLabel ?? null,
        lessonHref: input.lessonHref ?? null,
        posX: input.posX,
        posY: input.posY,
        sortOrder: input.sortOrder,
      },
    })
    .run();
}

export async function adminDeleteRoadmapNode(nodeId: string) {
  await db.delete(roadmapNodes).where(eq(roadmapNodes.id, nodeId)).run();
}

export async function adminReplaceRoadmapPrerequisites(
  nodeId: string,
  prerequisiteNodeIds: string[],
) {
  await db.transaction((tx: any) => {
    tx.delete(roadmapNodePrerequisites)
      .where(eq(roadmapNodePrerequisites.nodeId, nodeId))
      .run();
    const unique = [...new Set(prerequisiteNodeIds)].filter((id) => id !== nodeId);
    for (const prereqId of unique) {
      tx.insert(roadmapNodePrerequisites)
        .values({ nodeId, prerequisiteNodeId: prereqId })
        .onConflictDoNothing()
        .run();
    }
  });
}

export type AdminEdgeInput = {
  id: string;
  roadmapId: string;
  sourceNodeId: string;
  targetNodeId: string;
  kind: "main" | "branch";
};

export async function adminReplaceRoadmapEdges(
  roadmapId: string,
  edges: AdminEdgeInput[],
) {
  await db.transaction((tx: any) => {
    tx.delete(roadmapEdges).where(eq(roadmapEdges.roadmapId, roadmapId)).run();
    for (const e of edges) {
      tx.insert(roadmapEdges)
        .values({
          id: e.id,
          roadmapId: e.roadmapId,
          sourceNodeId: e.sourceNodeId,
          targetNodeId: e.targetNodeId,
          kind: e.kind,
        })
        .run();
    }
  });
}

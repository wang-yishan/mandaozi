import { asc, eq } from "drizzle-orm";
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
  const row = await db.select().from(roadmaps).orderBy(asc(roadmaps.sortOrder)).get();
  return row?.id ?? "mandarin-beginner-foundation";
}

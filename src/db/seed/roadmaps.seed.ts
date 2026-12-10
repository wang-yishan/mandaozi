import { eq } from "drizzle-orm";
import { ROADMAPS } from "../../modules/roadmaps/constants/roadmap-data";
import { db } from "../index";
import { upsertLearningItem } from "../repositories/learning-resources.repo";
import {
  roadmapEdges,
  roadmapNodePrerequisites,
  roadmapNodes,
  roadmaps,
} from "../schema";

export async function seedRoadmaps() {
  let nodeCount = 0;
  let edgeCount = 0;
  let prereqCount = 0;

  // Pass 1: upsert roadmaps and nodes so all FK targets exist before relations.
  for (let ri = 0; ri < ROADMAPS.length; ri++) {
    const roadmap = ROADMAPS[ri];

    await db
      .insert(roadmaps)
      .values({
        id: roadmap.id,
        title: roadmap.title,
        description: roadmap.description,
        sortOrder: ri,
      })
      .onConflictDoUpdate({
        target: roadmaps.id,
        set: {
          title: roadmap.title,
          description: roadmap.description,
          sortOrder: ri,
        },
      })
      .run();

    for (let ni = 0; ni < roadmap.nodes.length; ni++) {
      const node = roadmap.nodes[ni];
      await db
        .insert(roadmapNodes)
        .values({
          id: node.id,
          roadmapId: roadmap.id,
          title: node.title,
          description: node.description,
          category: node.category,
          estimatedDuration: node.estimatedDuration,
          lessonKind: node.lessonInfo?.kind ?? null,
          lessonLabel: node.lessonInfo?.label ?? null,
          lessonHref: node.lessonInfo?.href ?? null,
          posX: node.position.x,
          posY: node.position.y,
          sortOrder: ni,
        })
        .onConflictDoUpdate({
          target: roadmapNodes.id,
          set: {
            roadmapId: roadmap.id,
            title: node.title,
            description: node.description,
            category: node.category,
            estimatedDuration: node.estimatedDuration,
            lessonKind: node.lessonInfo?.kind ?? null,
            lessonLabel: node.lessonInfo?.label ?? null,
            lessonHref: node.lessonInfo?.href ?? null,
            posX: node.position.x,
            posY: node.position.y,
            sortOrder: ni,
          },
        })
        .run();
      nodeCount++;
    }
  }

  // Pass 2: relations after all nodes exist (avoids FK issues across/within roadmaps).
  for (const roadmap of ROADMAPS) {
    for (const node of roadmap.nodes) {
      await db
        .delete(roadmapNodePrerequisites)
        .where(eq(roadmapNodePrerequisites.nodeId, node.id))
        .run();

      for (const prereqId of node.prerequisiteIds) {
        await db
          .insert(roadmapNodePrerequisites)
          .values({ nodeId: node.id, prerequisiteNodeId: prereqId })
          .onConflictDoNothing()
          .run();
        prereqCount++;
      }
    }

    for (const edge of roadmap.edges) {
      await db
        .insert(roadmapEdges)
        .values({
          id: edge.id,
          roadmapId: roadmap.id,
          sourceNodeId: edge.source,
          targetNodeId: edge.target,
          kind: edge.kind ?? "main",
        })
        .onConflictDoUpdate({
          target: roadmapEdges.id,
          set: {
            roadmapId: roadmap.id,
            sourceNodeId: edge.source,
            targetNodeId: edge.target,
            kind: edge.kind ?? "main",
          },
        })
        .run();
      edgeCount++;
    }
  }

  // P2: seed learning items for world lesson categories (server-authoritative completion targets)
  const worldLessonSeeds = [
    {
      id: "li-world-greetings-lesson",
      title: "Greetings (World Lesson)",
      sourceRef: "/dashboard/world/greetings/lesson",
      metaJson: { categoryId: "greetings" },
      estimatedMin: 8,
    },
    {
      id: "li-world-basic-vocab-lesson",
      title: "Basic Vocabulary (World Lesson)",
      sourceRef: "/dashboard/world/basic-vocab/lesson",
      metaJson: { categoryId: "basic-vocab" },
      estimatedMin: 10,
    },
    {
      id: "li-world-numbers-lesson",
      title: "Numbers (World Lesson)",
      sourceRef: "/dashboard/world/numbers/lesson",
      metaJson: { categoryId: "numbers" },
      estimatedMin: 8,
    },
    {
      id: "li-world-pronunciation-lesson",
      title: "Pronunciation (World Lesson)",
      sourceRef: "/dashboard/world/pronunciation/lesson",
      metaJson: { categoryId: "pronunciation" },
      estimatedMin: 10,
    },
    {
      id: "li-world-basic-sentences-lesson",
      title: "Basic Sentences (World Lesson)",
      sourceRef: "/dashboard/world/basic-sentences/lesson",
      metaJson: { categoryId: "basic-sentences" },
      estimatedMin: 12,
    },
  ];
  for (const li of worldLessonSeeds) {
    upsertLearningItem({
      id: li.id,
      kind: "lesson",
      title: li.title,
      sourceType: "world_lesson",
      sourceRef: li.sourceRef,
      estimatedMin: li.estimatedMin,
      metaJson: li.metaJson,
      active: true,
    });
  }

  return {
    roadmaps: ROADMAPS.length,
    nodes: nodeCount,
    edges: edgeCount,
    prereqs: prereqCount,
  };
}

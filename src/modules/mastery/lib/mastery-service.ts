import {
  getLearningItemById,
  getUserLearningItemProgress,
  getUserRoadmapProgress,
  listAllLearningItems,
  listAllNodeResources,
  listAllRoadmapNodes,
  listLearningItemOccurrences,
  type MasteryLearningItemRow,
  type MasteryNodeResourceRow,
  type MasteryNodeRow,
} from "@/db/repositories/mastery.repo";
import { loadRoadmapProgressionContext } from "@/db/repositories/roadmap-progression.repo";
import { getRoadmapById } from "@/db/repositories/roadmaps.repo";
import {
  buildMasteryHref,
  fallbackLearningItemIdForNode,
} from "@/modules/mastery/lib/mastery-href";
import type {
  MasteryCardVM,
  MasteryRoadmapOccurrence,
} from "@/modules/mastery/types/mastery";
import type { RoadmapNodeVM } from "@/modules/roadmaps/types/roadmap";
import { buildRoadmapNodeVMsWithProgression } from "@/modules/roadmaps/utils/roadmap-progression-adapter";

const NODE_FALLBACK_PREFIX = "li:node:";

export function isSafeSourceHref(
  value: string | null | undefined,
): value is string {
  if (typeof value !== "string" || !value) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return false;
}

function toSourceHref(
  sourceRef: string | null | undefined,
): string | undefined {
  return isSafeSourceHref(sourceRef) ? sourceRef : undefined;
}

/** Internal occurrence carrying ordering/description data not exposed in the VM. */
interface OccurrenceDraft extends MasteryRoadmapOccurrence {
  nodeDescription: string;
  isPrimary: boolean;
  roadmapSortOrder: number;
  nodeSortOrder: number;
}

type CardDraft = Omit<MasteryCardVM, "roadmapOccurrences"> & {
  roadmapOccurrences: OccurrenceDraft[];
};

function sortOccurrences(list: OccurrenceDraft[]): OccurrenceDraft[] {
  return list.sort((a, b) => {
    if (a.roadmapSortOrder !== b.roadmapSortOrder)
      return a.roadmapSortOrder - b.roadmapSortOrder;
    if (a.nodeSortOrder !== b.nodeSortOrder)
      return a.nodeSortOrder - b.nodeSortOrder;
    if (a.roadmapId !== b.roadmapId)
      return a.roadmapId.localeCompare(b.roadmapId);
    return a.nodeId.localeCompare(b.nodeId);
  });
}

function toOccurrence(o: OccurrenceDraft): MasteryRoadmapOccurrence {
  return {
    roadmapId: o.roadmapId,
    roadmapTitle: o.roadmapTitle,
    nodeId: o.nodeId,
    nodeTitle: o.nodeTitle,
    prerequisites: o.prerequisites,
    masteryHref: o.masteryHref,
  };
}

function buildOccurrencesByItem(
  resources: MasteryNodeResourceRow[],
  nodeById: Map<string, MasteryNodeRow>,
): Map<string, OccurrenceDraft[]> {
  const map = new Map<string, OccurrenceDraft[]>();
  for (const r of resources) {
    const node = nodeById.get(r.nodeId);
    if (!node) continue;
    const occ: OccurrenceDraft = {
      roadmapId: node.roadmapId,
      roadmapTitle: node.roadmapTitle,
      nodeId: node.nodeId,
      nodeTitle: node.nodeTitle,
      prerequisites: [],
      masteryHref: buildMasteryHref(r.learningItemId, {
        roadmapId: node.roadmapId,
        nodeId: node.nodeId,
      }),
      nodeDescription: node.nodeDescription,
      isPrimary: r.isPrimary,
      roadmapSortOrder: node.roadmapSortOrder,
      nodeSortOrder: node.nodeSortOrder,
    };
    const list = map.get(r.learningItemId) ?? [];
    list.push(occ);
    map.set(r.learningItemId, list);
  }
  for (const list of map.values()) sortOccurrences(list);
  return map;
}

/** Canonical learning card id for a node, mirroring roadmap progression resolution. */
function effectiveItemIdForNode(
  node: MasteryNodeRow,
  resourcesByNode: Map<string, MasteryNodeResourceRow[]>,
): string {
  const list = resourcesByNode.get(node.nodeId) ?? [];
  const primary = list.find((r) => r.isPrimary);
  if (primary) return primary.learningItemId;
  const best = [...list].sort((a, b) => {
    const aLearn = a.role === "learn" ? 0 : 1;
    const bLearn = b.role === "learn" ? 0 : 1;
    if (aLearn !== bLearn) return aLearn - bLearn;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.learningItemId.localeCompare(b.learningItemId);
  })[0];
  return best?.learningItemId ?? fallbackLearningItemIdForNode(node.nodeId);
}

function buildCardFromItem(
  item: MasteryLearningItemRow,
  occurrences: OccurrenceDraft[],
  roadmapId?: string | null,
): CardDraft {
  const filteredOccurrences = roadmapId
    ? occurrences.filter((o) => o.roadmapId === roadmapId)
    : occurrences;
  const primaryOccurrence =
    filteredOccurrences.find((o) => o.isPrimary) ?? filteredOccurrences[0];
  return {
    learningItemId: item.id,
    title: item.title,
    description:
      primaryOccurrence?.nodeDescription ??
      (item.sourceRef.startsWith("node:")
        ? "Learning card for roadmap mastery."
        : ""),
    kind: item.kind,
    sourceType: item.sourceType,
    ...(toSourceHref(item.sourceRef) ? { sourceHref: item.sourceRef } : {}),
    estimatedMin: item.estimatedMin,
    roadmapOccurrences: [...occurrences],
  };
}

function buildSyntheticNodeCard(
  effectiveId: string,
  node: MasteryNodeRow,
  item: MasteryLearningItemRow | undefined,
): CardDraft {
  const sourceRef = node.lessonHref ?? item?.sourceRef ?? `node:${node.nodeId}`;
  return {
    learningItemId: effectiveId,
    title: item?.title?.trim() || node.lessonLabel?.trim() || node.nodeTitle,
    description: node.nodeDescription,
    kind: item?.kind ?? node.lessonKind ?? "lesson",
    sourceType:
      item?.sourceType ?? (node.lessonHref ? "internal_route" : "content"),
    ...(toSourceHref(sourceRef) ? { sourceHref: sourceRef } : {}),
    estimatedMin: item?.estimatedMin ?? null,
    roadmapOccurrences: [],
  };
}

export async function listMasteryCards(args?: {
  userId?: string | null;
  roadmapId?: string | null;
}): Promise<MasteryCardVM[]> {
  const userId = args?.userId ?? null;
  const roadmapId = args?.roadmapId ?? null;

  const items = await listAllLearningItems();
  const itemById = new Map(items.map((i) => [i.id, i]));

  const nodes = await listAllRoadmapNodes();
  const nodeById = new Map(nodes.map((n) => [n.nodeId, n]));

  const resources = await listAllNodeResources();
  const resourcesByNode = new Map<string, MasteryNodeResourceRow[]>();
  for (const r of resources) {
    const list = resourcesByNode.get(r.nodeId) ?? [];
    list.push(r);
    resourcesByNode.set(r.nodeId, list);
  }

  const occurrencesByItem = buildOccurrencesByItem(resources, nodeById);

  const cardsById = new Map<string, CardDraft>();

  // 1) Every active learning item becomes a card (including standalone items).
  for (const item of items.filter((i) => i.active)) {
    cardsById.set(
      item.id,
      buildCardFromItem(item, occurrencesByItem.get(item.id) ?? [], roadmapId),
    );
  }

  // 2) Every roadmap node becomes a card keyed by its canonical learning item,
  //    synthesizing a `li:node:<nodeId>` card when no active item backs it.
  for (const node of nodes) {
    const effectiveId = effectiveItemIdForNode(node, resourcesByNode);
    let card = cardsById.get(effectiveId);
    if (!card) {
      card = buildSyntheticNodeCard(
        effectiveId,
        node,
        itemById.get(effectiveId),
      );
      cardsById.set(effectiveId, card);
    }

    const hasOccurrence = card.roadmapOccurrences.some(
      (o) => o.roadmapId === node.roadmapId && o.nodeId === node.nodeId,
    );
    if (!hasOccurrence) {
      card.roadmapOccurrences.push({
        roadmapId: node.roadmapId,
        roadmapTitle: node.roadmapTitle,
        nodeId: node.nodeId,
        nodeTitle: node.nodeTitle,
        prerequisites: [],
        masteryHref: buildMasteryHref(effectiveId, {
          roadmapId: node.roadmapId,
          nodeId: node.nodeId,
        }),
        nodeDescription: node.nodeDescription,
        isPrimary: true,
        roadmapSortOrder: node.roadmapSortOrder,
        nodeSortOrder: node.nodeSortOrder,
      });
    }
  }

  const cards: MasteryCardVM[] = [];
  for (const draft of cardsById.values()) {
    const { roadmapOccurrences, ...rest } = draft;
    const sorted = sortOccurrences(roadmapOccurrences);
    const filtered = roadmapId
      ? sorted.filter((o) => o.roadmapId === roadmapId)
      : sorted;

    // When filtering by roadmap, keep only cards present in that roadmap.
    if (roadmapId && filtered.length === 0) continue;

    const progress = userId
      ? await getUserLearningItemProgress({
          userId,
          learningItemId: rest.learningItemId,
        })
      : null;

    cards.push({
      ...rest,
      roadmapOccurrences: filtered.map(toOccurrence),
      ...(progress
        ? {
            progress: {
              status: progress.status,
              completedAt: progress.completedAt?.toISOString() ?? null,
            },
          }
        : {}),
    });
  }

  return cards;
}

export interface MasteryCardDetailResult {
  card: MasteryCardVM;
  nodeVm: RoadmapNodeVM | null;
  roadmapTitle?: string;
}

export async function getMasteryCardDetail(args: {
  learningItemId: string;
  userId?: string | null;
  roadmapId?: string | null;
  nodeId?: string | null;
}): Promise<MasteryCardDetailResult | null> {
  const rawItem = await getLearningItemById(args.learningItemId);
  let occurrences = await listLearningItemOccurrences(args.learningItemId);
  let item: MasteryLearningItemRow | null = rawItem;

  // Every roadmap node is a mastery card. Node-backed fallback cards
  // (`li:node:<nodeId>`) and node-attached items resolve even without an
  // active `learning_items` row, so no node dead-ends at notFound().
  if (!item || !item.active) {
    const fallbackNodeId = args.learningItemId.startsWith(NODE_FALLBACK_PREFIX)
      ? args.learningItemId.slice(NODE_FALLBACK_PREFIX.length)
      : null;
    const nodeId =
      args.nodeId ?? fallbackNodeId ?? occurrences[0]?.nodeId ?? null;
    const nodeRow = nodeId
      ? (await listAllRoadmapNodes()).find(
          (n) =>
            n.nodeId === nodeId &&
            (!args.roadmapId || n.roadmapId === args.roadmapId),
        )
      : undefined;

    if (nodeRow) {
      item = {
        id: args.learningItemId,
        kind: item?.kind ?? nodeRow.lessonKind ?? "lesson",
        title:
          item?.title?.trim() ||
          nodeRow.lessonLabel?.trim() ||
          nodeRow.nodeTitle,
        sourceType:
          item?.sourceType ??
          (nodeRow.lessonHref ? "internal_route" : "content"),
        sourceRef:
          item?.sourceRef ?? nodeRow.lessonHref ?? `node:${nodeRow.nodeId}`,
        estimatedMin: item?.estimatedMin ?? null,
        active: true,
      };
      if (
        !occurrences.some(
          (o) =>
            o.roadmapId === nodeRow.roadmapId && o.nodeId === nodeRow.nodeId,
        )
      ) {
        occurrences = [
          ...occurrences,
          {
            roadmapId: nodeRow.roadmapId,
            roadmapTitle: nodeRow.roadmapTitle,
            nodeId: nodeRow.nodeId,
            nodeTitle: nodeRow.nodeTitle,
            nodeDescription: nodeRow.nodeDescription,
            nodeCategory: nodeRow.nodeCategory,
            estimatedDuration: nodeRow.estimatedDuration,
            lessonKind: nodeRow.lessonKind,
            lessonLabel: nodeRow.lessonLabel,
            lessonHref: nodeRow.lessonHref,
            isPrimary: true,
            role: "learn",
            sortOrder: nodeRow.nodeSortOrder,
          },
        ];
      }
    } else if (rawItem && occurrences.length > 0) {
      item = { ...rawItem, active: true };
    }
  }

  if (!item || !item.active) return null;
  const progress = args.userId
    ? await getUserLearningItemProgress({
        userId: args.userId,
        learningItemId: item.id,
      })
    : null;

  let nodeVm: RoadmapNodeVM | null = null;
  let roadmapTitle: string | undefined;
  let roadmapContext: MasteryCardVM["roadmapContext"];

  const selectedOccurrence =
    (args.roadmapId && args.nodeId
      ? occurrences.find(
          (o) => o.roadmapId === args.roadmapId && o.nodeId === args.nodeId,
        )
      : null) ??
    (args.roadmapId
      ? occurrences.find((o) => o.roadmapId === args.roadmapId)
      : null) ??
    occurrences.find((o) => o.isPrimary) ??
    occurrences[0];

  const contextRoadmapId = args.roadmapId ?? selectedOccurrence?.roadmapId;
  const contextNodeId = args.nodeId ?? selectedOccurrence?.nodeId;

  if (contextRoadmapId) {
    const roadmap = await getRoadmapById(contextRoadmapId);
    if (roadmap) {
      roadmapTitle = roadmap.title;
      const nodeIds = roadmap.nodes.map((n) => n.id);
      const progressionCtx = args.userId
        ? loadRoadmapProgressionContext({
            userId: args.userId,
            roadmapId: roadmap.id,
            nodeIds,
          })
        : {
            branchChoices: {},
            primaryLearningItemByNodeId: {},
            nodeCompetenciesByNodeId: {},
            nodeResourcesByNodeId: {},
            nodeAssessmentsByNodeId: {},
          };

      // Verify learning item belongs to node/resource if nodeId supplied
      if (contextNodeId) {
        const node = roadmap.nodes.find((n) => n.id === contextNodeId);
        if (node) {
          const primary =
            progressionCtx.primaryLearningItemByNodeId[contextNodeId];
          const primaryId =
            primary?.learningItemId ?? fallbackLearningItemIdForNode(node.id);
          const resources =
            progressionCtx.nodeResourcesByNodeId[contextNodeId] ?? [];
          const belongs =
            primaryId === item.id ||
            resources.some((r) => r.id === item.id) ||
            occurrences.some(
              (o) =>
                o.roadmapId === contextRoadmapId && o.nodeId === contextNodeId,
            );
          if (belongs) {
            const progressState = args.userId
              ? await getUserRoadmapProgress({
                  userId: args.userId,
                  roadmapId: roadmap.id,
                })
              : { completedNodeIds: [], inProgressNodeId: null };
            const vms = buildRoadmapNodeVMsWithProgression(
              roadmap,
              progressState,
              progressionCtx,
            );
            nodeVm = vms.find((n) => n.id === contextNodeId) ?? null;
            if (nodeVm) {
              roadmapContext = {
                roadmapId: roadmap.id,
                roadmapTitle: roadmap.title,
                nodeId: nodeVm.id,
                nodeTitle: nodeVm.title,
                status: nodeVm.status,
                prerequisites: nodeVm.prerequisites,
                unlockRule: nodeVm.unlockRule,
                failedConditions: nodeVm.failedConditions,
                satisfiedConditions: nodeVm.satisfiedConditions,
                canOpen: nodeVm.canOpen,
                canComplete: nodeVm.canComplete,
              };
            }
          }
        }
      }
    }
  }

  const card: MasteryCardVM = {
    learningItemId: item.id,
    title: item.title,
    description:
      nodeVm?.description ??
      selectedOccurrence?.nodeDescription ??
      (item.sourceRef.startsWith("node:")
        ? "Learning card for roadmap mastery."
        : ""),
    kind: nodeVm?.lessonInfo?.kind ?? item.kind,
    sourceType: item.sourceType,
    ...(toSourceHref(nodeVm?.sourceHref ?? item.sourceRef)
      ? { sourceHref: (nodeVm?.sourceHref ?? item.sourceRef) as string }
      : {}),
    estimatedMin: item.estimatedMin,
    ...(roadmapContext ? { roadmapContext } : {}),
    roadmapOccurrences: occurrences.map((o) => ({
      roadmapId: o.roadmapId,
      roadmapTitle: o.roadmapTitle,
      nodeId: o.nodeId,
      nodeTitle: o.nodeTitle,
      prerequisites: [],
      masteryHref: buildMasteryHref(item.id, {
        roadmapId: o.roadmapId,
        nodeId: o.nodeId,
      }),
    })),
    ...(progress
      ? {
          progress: {
            status: progress.status,
            completedAt: progress.completedAt?.toISOString() ?? null,
          },
        }
      : {}),
    ...(nodeVm?.resources ? { resources: nodeVm.resources } : {}),
    ...(nodeVm?.assessments ? { assessments: nodeVm.assessments } : {}),
    ...(nodeVm?.competencies?.length
      ? { competencyIds: nodeVm.competencies.map((c) => c.id) }
      : {}),
  };

  return { card, nodeVm, roadmapTitle };
}

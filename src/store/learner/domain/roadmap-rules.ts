import type { RoadmapChoiceById } from "@/modules/roadmaps/types/roadmap";
import type {
  RoadmapProgressById,
  RoadmapProgressState,
} from "../types";

export function createEmptyRoadmapProgress(): RoadmapProgressState {
  return { completedNodeIds: [], inProgressNodeId: null };
}

export function getRoadmapProgress(
  progressById: RoadmapProgressById,
  roadmapId: string,
): RoadmapProgressState {
  return progressById[roadmapId] ?? createEmptyRoadmapProgress();
}

export function setRoadmapInProgress(
  progressById: RoadmapProgressById,
  roadmapId: string,
  nodeId: string,
): RoadmapProgressById | null {
  const current = getRoadmapProgress(progressById, roadmapId);
  if (current.completedNodeIds.includes(nodeId)) return null;
  if (current.inProgressNodeId === nodeId) return null;
  return {
    ...progressById,
    [roadmapId]: { ...current, inProgressNodeId: nodeId },
  };
}

export function completeRoadmapNode(
  progressById: RoadmapProgressById,
  roadmapId: string,
  nodeId: string,
): RoadmapProgressById | null {
  const current = getRoadmapProgress(progressById, roadmapId);

  if (current.completedNodeIds.includes(nodeId)) {
    if (current.inProgressNodeId !== nodeId) return null;
    return {
      ...progressById,
      [roadmapId]: { ...current, inProgressNodeId: null },
    };
  }

  return {
    ...progressById,
    [roadmapId]: {
      completedNodeIds: [...current.completedNodeIds, nodeId],
      inProgressNodeId:
        current.inProgressNodeId === nodeId ? null : current.inProgressNodeId,
    },
  };
}

export function setRoadmapNodeChoice(
  choiceById: RoadmapChoiceById,
  roadmapId: string,
  nodeId: string,
  choiceId: string | null,
): RoadmapChoiceById | null {
  const prevRoadmap = choiceById[roadmapId] ?? {};
  const prevChoice = prevRoadmap[nodeId];
  const normalizedChoice =
    typeof choiceId === "string" && choiceId.length > 0 ? choiceId : null;

  if (normalizedChoice === null) {
    if (!(nodeId in prevRoadmap)) return null;
    const nextRoadmap = { ...prevRoadmap };
    delete nextRoadmap[nodeId];
    const nextAll = { ...choiceById };
    if (Object.keys(nextRoadmap).length === 0) {
      delete nextAll[roadmapId];
    } else {
      nextAll[roadmapId] = nextRoadmap;
    }
    return nextAll;
  }

  if (prevChoice === normalizedChoice) return null;
  return {
    ...choiceById,
    [roadmapId]: {
      ...prevRoadmap,
      [nodeId]: normalizedChoice,
    },
  };
}

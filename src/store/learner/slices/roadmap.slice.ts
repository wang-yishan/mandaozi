import type { StateCreator } from "zustand";
import {
  completeRoadmapNode,
  setRoadmapInProgress,
  setRoadmapNodeChoice,
} from "../domain/roadmap-rules";
import type { LearnerState, RoadmapActions } from "../types";

export const createRoadmapSlice: StateCreator<
  LearnerState,
  [],
  [],
  RoadmapActions
> = (set) => ({
  setRoadmapInProgress: (roadmapId, nodeId) =>
    set((state) => {
      const roadmapProgressById = setRoadmapInProgress(
        state.roadmapProgressById,
        roadmapId,
        nodeId,
      );
      return roadmapProgressById ? { roadmapProgressById } : {};
    }),

  completeRoadmapNode: (roadmapId, nodeId) =>
    set((state) => {
      const roadmapProgressById = completeRoadmapNode(
        state.roadmapProgressById,
        roadmapId,
        nodeId,
      );
      return roadmapProgressById ? { roadmapProgressById } : {};
    }),

  setSelectedPathRoadmapId: (roadmapId) =>
    set({ selectedPathRoadmapId: roadmapId }),

  setRoadmapNodeChoice: (roadmapId, nodeId, choiceId) =>
    set((state) => {
      const roadmapChoiceById = setRoadmapNodeChoice(
        state.roadmapChoiceById,
        roadmapId,
        nodeId,
        choiceId,
      );
      return roadmapChoiceById ? { roadmapChoiceById } : {};
    }),
});

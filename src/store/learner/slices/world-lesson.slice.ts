import type { StateCreator } from "zustand";
import {
  advanceWorldLessonStep,
  answerWorldLesson,
  createInitialWorldLessonSession,
  pickWorldMatch,
} from "../domain/world-lesson-rules";
import type { LearnerState, WorldLessonActions } from "../types";

export const createWorldLessonSlice: StateCreator<
  LearnerState,
  [],
  [],
  WorldLessonActions
> = (set) => ({
  selectWorldCategory: (id) => set({ selectedWorldCategoryId: id }),

  startWorldLesson: () => set(createInitialWorldLessonSession()),

  answerWorldLesson: (pick, correct) =>
    set((state) => answerWorldLesson(state, pick, correct) ?? {}),

  pickWorldMatch: (item) =>
    set((state) => pickWorldMatch(state, item) ?? {}),

  nextWorldLessonStep: () => set((state) => advanceWorldLessonStep(state)),
});

import type { StateCreator } from "zustand";
import {
  addXp,
  claimDailyReward,
  toggleFavorite,
  toggleTaskProgress,
} from "../domain/progress-rules";
import type { LearnerState, ProgressActions } from "../types";

export const createProgressSlice: StateCreator<
  LearnerState,
  [],
  [],
  ProgressActions
> = (set) => ({
  toggleFavorite: (hanzi) =>
    set((state) => ({ favorites: toggleFavorite(state.favorites, hanzi) })),

  toggleTask: (taskId, xpReward) =>
    set((state) => toggleTaskProgress(state, taskId, xpReward)),

  claimDailyReward: () =>
    set((state) => {
      const next = claimDailyReward(state);
      return next ?? {};
    }),

  addXp: (amount) => set((state) => ({ xp: addXp(state.xp, amount) })),
});

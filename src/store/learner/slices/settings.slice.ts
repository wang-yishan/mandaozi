import type { StateCreator } from "zustand";
import { toggleProfileLanguage } from "@mandaozi/business/profile";
import type { LearnerState, SettingsActions } from "../types";

export const createSettingsSlice: StateCreator<
  LearnerState,
  [],
  [],
  SettingsActions
> = (set) => ({
  setGoal: (goal) => set({ goal }),
  setLevel: (level) => set({ level }),
  setDailyGoal: (dailyGoal) => set({ dailyGoal }),
  setReminders: (reminders) => set({ reminders }),
  setSound: (sound) => set({ sound }),
  toggleLanguage: () =>
    set((state) => ({
      language: toggleProfileLanguage(state.language),
    })),
});

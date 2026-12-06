"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  EMPTY_WORLD_PROGRESS,
  type WorldPrototypeProgress,
} from "../../types/progress";
import type { WorldStatus } from "../../types/world";

interface WorldPrototypeStore extends WorldPrototypeProgress {
  setWorldStatus: (worldId: string, status: WorldStatus) => void;
  setLocationStatus: (locationId: string, status: WorldStatus) => void;
  setQuestStatus: (questId: string, status: WorldStatus) => void;
  completeActivity: (
    activityId: string,
    correct: boolean,
    score?: number,
  ) => void;
  setDialogueResponse: (dialogueId: string, responseId: string) => void;
  addExp: (amount: number) => void;
  setLastPlayedQuest: (questId: string) => void;
  hydrateFromServer: (progress: WorldPrototypeProgress) => void;
  resetPrototype: () => void;
}

export const useWorldPrototypeProgress = create<WorldPrototypeStore>()(
  persist(
    (set) => ({
      ...EMPTY_WORLD_PROGRESS,
      setWorldStatus: (worldId, status) =>
        set((s) => ({ worlds: { ...s.worlds, [worldId]: status } })),
      setLocationStatus: (locationId, status) =>
        set((s) => ({ locations: { ...s.locations, [locationId]: status } })),
      setQuestStatus: (questId, status) =>
        set((s) => ({ quests: { ...s.quests, [questId]: status } })),
      completeActivity: (activityId, correct, score) =>
        set((s) => ({
          activities: {
            ...s.activities,
            [activityId]: { completed: true, correct, score },
          },
        })),
      setDialogueResponse: (dialogueId, responseId) =>
        set((s) => ({
          dialogueResponses: {
            ...s.dialogueResponses,
            [dialogueId]: responseId,
          },
        })),
      addExp: (amount) => set((s) => ({ expEarned: s.expEarned + amount })),
      setLastPlayedQuest: (questId) => set({ lastPlayedQuestId: questId }),
      hydrateFromServer: (progress) =>
        set((s) => ({
          // DB/auth progress is authoritative for progression-critical fields.
          worlds: progress.worlds ?? {},
          locations: progress.locations ?? {},
          quests: progress.quests ?? {},
          activities: progress.activities ?? {},
          expEarned: progress.expEarned ?? 0,
          lastPlayedQuestId: progress.lastPlayedQuestId ?? s.lastPlayedQuestId,
          // Keep local-only UI state.
          dialogueResponses: s.dialogueResponses,
        })),
      resetPrototype: () => set({ ...EMPTY_WORLD_PROGRESS }),
    }),
    {
      name: "world-prototype-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        worlds: s.worlds,
        locations: s.locations,
        quests: s.quests,
        activities: s.activities,
        dialogueResponses: s.dialogueResponses,
        expEarned: s.expEarned,
        lastPlayedQuestId: s.lastPlayedQuestId,
      }),
    },
  ),
);

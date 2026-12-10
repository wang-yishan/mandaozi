import type { StateCreator } from "zustand";
import type {
  LearnerState,
  NpcInteractionState,
  QuestActions,
  UserQuestProgressState,
} from "../types";

export const createQuestSlice: StateCreator<
  LearnerState,
  [],
  [],
  QuestActions
> = (set) => ({
  setActiveNpcId: (npcId) => set({ activeNpcId: npcId }),

  setNpcInteractionLoading: (loading) =>
    set({ npcInteractionLoading: loading }),

  setNpcInteractionError: (error) => set({ npcInteractionError: error }),

  setNpcInteraction: (interaction: NpcInteractionState | null) =>
    set({ npcInteraction: interaction, npcInteractionError: null }),

  setActiveUserQuestProgress: (progress: UserQuestProgressState | null) =>
    set({
      activeUserQuestProgress: progress,
      activeUserQuestId: progress?.userQuest.id ?? null,
    }),

  markQuestAcceptedLocal: (questId: string, userQuestId: string) =>
    set((state) => {
      const interaction = state.npcInteraction;
      if (!interaction) return {};
      const updateList = (list: typeof interaction.quests.main) =>
        list.map((q) =>
          q.id === questId
            ? { ...q, userStatus: "in_progress" as const, userQuestId }
            : q,
        );
      return {
        npcInteraction: {
          ...interaction,
          quests: {
            main: updateList(interaction.quests.main),
            side: updateList(interaction.quests.side),
          },
        },
      };
    }),

  markObjectiveCompletedLocal: (objectiveId: string) =>
    set((state) => {
      const progress = state.activeUserQuestProgress;
      if (!progress) return {};
      return {
        activeUserQuestProgress: {
          ...progress,
          objectives: progress.objectives.map((o) =>
            o.objectiveId === objectiveId
              ? {
                  ...o,
                  completed: true,
                  completedAt: o.completedAt ?? new Date().toISOString(),
                }
              : o,
          ),
        },
      };
    }),

  markActiveQuestCompletedLocal: (xpAwarded: number) =>
    set((state) => {
      const progress = state.activeUserQuestProgress;
      const interaction = state.npcInteraction;
      const questId = progress?.userQuest.questId;
      const nextInteraction =
        interaction && questId
          ? {
              ...interaction,
              quests: {
                main: interaction.quests.main.map((q) =>
                  q.id === questId
                    ? { ...q, userStatus: "completed" as const }
                    : q,
                ),
                side: interaction.quests.side.map((q) =>
                  q.id === questId
                    ? { ...q, userStatus: "completed" as const }
                    : q,
                ),
              },
            }
          : interaction;

      return {
        npcInteraction: nextInteraction,
        activeUserQuestProgress: progress
          ? {
              ...progress,
              userQuest: {
                ...progress.userQuest,
                status: "completed",
                completedAt:
                  progress.userQuest.completedAt ?? new Date().toISOString(),
                xpAwarded,
              },
            }
          : progress,
      };
    }),

  clearNpcInteraction: () =>
    set({
      activeNpcId: null,
      npcInteraction: null,
      npcInteractionLoading: false,
      npcInteractionError: null,
      activeUserQuestId: null,
      activeUserQuestProgress: null,
    }),
});

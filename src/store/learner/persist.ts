import { createJSONStorage } from "zustand/middleware";
import type { LearnerPersistedStateShape, LearnerState } from "./types";

export const LEARNER_PERSIST_NAME = "mandaozi-learner-v1";

export const learnerPersistStorage = createJSONStorage(() =>
  typeof window !== "undefined"
    ? window.localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
);

export function partializeLearnerState(
  state: LearnerState,
): LearnerPersistedStateShape {
  return {
    xp: state.xp,
    wordsMastered: state.wordsMastered,
    lessonsCompleted: state.lessonsCompleted,
    streakDays: state.streakDays,
    accuracy: state.accuracy,
    favorites: state.favorites,
    tasksDone: state.tasksDone,
    claimedDailyReward: state.claimedDailyReward,
    completedLessons: state.completedLessons,
    themeMode: state.themeMode,
    goal: state.goal,
    level: state.level,
    dailyGoal: state.dailyGoal,
    reminders: state.reminders,
    sound: state.sound,
    language: state.language,
    onboardingDone: state.onboardingDone,
    intensiveEnrolled: state.intensiveEnrolled,
    sidebarCollapsed: state.sidebarCollapsed,
    moreMenuLayout: state.moreMenuLayout,
    roadmapProgressById: state.roadmapProgressById,
    selectedPathRoadmapId: state.selectedPathRoadmapId,
    roadmapChoiceById: state.roadmapChoiceById,
  };
}

export function selectLearnerPersistedState(
  state: LearnerState,
): LearnerPersistedStateShape {
  return partializeLearnerState(state);
}


"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialLearnerState } from "./initial-state";
import {
  LEARNER_PERSIST_NAME,
  learnerPersistStorage,
  partializeLearnerState,
} from "./persist";
import { createOnboardingSlice } from "./slices/onboarding.slice";
import { createProgressSlice } from "./slices/progress.slice";
import { createQuestSlice } from "./slices/quests.slice";
import { createRoadmapSlice } from "./slices/roadmap.slice";
import { createSettingsSlice } from "./slices/settings.slice";
import { createUiSlice } from "./slices/ui.slice";
import { createWorldLessonSlice } from "./slices/world-lesson.slice";
import type { LearnerState } from "./types";

export { initialLearnerState } from "./initial-state";

export {
  LEARNER_PERSIST_NAME,
  partializeLearnerState,
  selectLearnerPersistedState,
} from "./persist";
export type {
  Goal,
  LearnerPersistedStateShape,
  LearnerProgress,
  LearnerSettings,
  LearnerState,
  LearnerUIState,
  LessonResult,
  Level,
  MoreMenuLayout,
  NpcInteractionState,
  NpcQuestUserStatus,
  NpcQuestViewState,
  QuestActions,
  QuestUiState,
  RoadmapProgressById,
  RoadmapProgressState,
  SaveStatus,
  ToastVariant,
  UserQuestProgressState,
} from "./types";

export const useLearnerStore = create<LearnerState>()(
  persist(
    (...args) => ({
      ...initialLearnerState,
      ...createOnboardingSlice(...args),
      ...createSettingsSlice(...args),
      ...createProgressSlice(...args),
      ...createUiSlice(...args),
      ...createWorldLessonSlice(...args),
      ...createRoadmapSlice(...args),
      ...createQuestSlice(...args),
    }),
    {
      name: LEARNER_PERSIST_NAME,
      storage: learnerPersistStorage,
      partialize: partializeLearnerState,
    },
  ),
);

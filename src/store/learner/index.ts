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
import { createRoadmapSlice } from "./slices/roadmap.slice";
import { createSettingsSlice } from "./slices/settings.slice";
import { createUiSlice } from "./slices/ui.slice";
import { createWorldLessonSlice } from "./slices/world-lesson.slice";
import type { LearnerState } from "./types";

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
  RoadmapProgressById,
  RoadmapProgressState,
  SaveStatus,
  ThemeMode,
  ToastVariant,
} from "./types";

export {
  LEARNER_PERSIST_NAME,
  partializeLearnerState,
  selectLearnerPersistedState,
} from "./persist";
export { initialLearnerState } from "./initial-state";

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
    }),
    {
      name: LEARNER_PERSIST_NAME,
      storage: learnerPersistStorage,
      partialize: partializeLearnerState,
    },
  ),
);

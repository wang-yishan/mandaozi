import type { StateCreator } from "zustand";
import type { LearnerState, OnboardingActions } from "../types";

export const createOnboardingSlice: StateCreator<
  LearnerState,
  [],
  [],
  OnboardingActions
> = (set) => ({
  setOnboardingStep: (step) => set({ onboardingStep: step }),
  completeOnboarding: () => set({ onboardingDone: true, onboardingStep: 0 }),
  resetOnboarding: () => set({ onboardingDone: false, onboardingStep: 0 }),
});

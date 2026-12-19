"use client";

import { useCallback } from "react";
import {
  getOnboardingProgress,
  isOnboardingFirstStep,
  isOnboardingLastStep,
  nextOnboardingStep,
  prevOnboardingStep,
} from "@mandaozi/business/onboarding";
import { useLearnerStore, type Goal } from "@/store/learner-store";

export type OnboardingGoalOption = {
  id: Goal;
  emoji: string;
  descKey: "goalTravelDesc" | "goalHskDesc" | "goalConversationDesc" | "goalCultureDesc";
};

/** UI metadata only; valid goal ids/rules live in business packages. */
export const ONBOARDING_GOAL_OPTIONS: readonly OnboardingGoalOption[] = [
  { id: "Travel", descKey: "goalTravelDesc", emoji: "✈️" },
  { id: "HSK", descKey: "goalHskDesc", emoji: "📝" },
  { id: "Conversation", descKey: "goalConversationDesc", emoji: "💬" },
  { id: "Culture", descKey: "goalCultureDesc", emoji: "🏮" },
] as const;

/** Web adapter: binds learner store to platform-neutral onboarding rules. */
export function useOnboardingFlow() {
  const step = useLearnerStore((s) => s.onboardingStep);
  const goal = useLearnerStore((s) => s.goal);
  const level = useLearnerStore((s) => s.level);
  const dailyGoal = useLearnerStore((s) => s.dailyGoal);

  const setStep = useLearnerStore((s) => s.setOnboardingStep);
  const setGoal = useLearnerStore((s) => s.setGoal);
  const setLevel = useLearnerStore((s) => s.setLevel);
  const setDailyGoal = useLearnerStore((s) => s.setDailyGoal);
  const complete = useLearnerStore((s) => s.completeOnboarding);

  const progress = getOnboardingProgress(step);

  const goBack = useCallback(() => {
    setStep(prevOnboardingStep(step));
  }, [setStep, step]);

  const goNextOrComplete = useCallback(() => {
    if (isOnboardingLastStep(step)) {
      complete();
      return;
    }
    setStep(nextOnboardingStep(step));
  }, [complete, setStep, step]);

  return {
    step: progress.currentStep,
    totalSteps: progress.totalSteps,
    isFirstStep: isOnboardingFirstStep(step),
    isLastStep: isOnboardingLastStep(step),
    goal,
    level,
    dailyGoal,
    goalOptions: ONBOARDING_GOAL_OPTIONS,
    setGoal,
    setLevel,
    setDailyGoal,
    goBack,
    goNextOrComplete,
    skip: complete,
  } as const;
}

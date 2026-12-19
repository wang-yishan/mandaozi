export const ONBOARDING_GOALS = [
  "Travel",
  "HSK",
  "Conversation",
  "Culture",
] as const;

export type OnboardingGoal = (typeof ONBOARDING_GOALS)[number];

export const ONBOARDING_TOTAL_STEPS = 3;
export const ONBOARDING_FIRST_STEP = 0;
export const ONBOARDING_LAST_STEP = ONBOARDING_TOTAL_STEPS - 1;

/** Platform-neutral onboarding draft contract (UI/store may hold a richer shape). */
export interface OnboardingDraft {
  goal: OnboardingGoal;
  level: string;
  dailyGoalMinutes: number;
  step: number;
}

export function clampOnboardingStep(step: number): number {
  if (!Number.isFinite(step)) return ONBOARDING_FIRST_STEP;
  return Math.min(
    ONBOARDING_LAST_STEP,
    Math.max(ONBOARDING_FIRST_STEP, Math.trunc(step)),
  );
}

export function nextOnboardingStep(step: number): number {
  return clampOnboardingStep(clampOnboardingStep(step) + 1);
}

export function prevOnboardingStep(step: number): number {
  return clampOnboardingStep(clampOnboardingStep(step) - 1);
}

export function isOnboardingFirstStep(step: number): boolean {
  return clampOnboardingStep(step) === ONBOARDING_FIRST_STEP;
}

export function isOnboardingLastStep(step: number): boolean {
  return clampOnboardingStep(step) === ONBOARDING_LAST_STEP;
}

export function getOnboardingProgress(step: number): {
  currentStep: number;
  totalSteps: number;
  /** 0..1 */
  ratio: number;
} {
  const currentStep = clampOnboardingStep(step);
  return {
    currentStep,
    totalSteps: ONBOARDING_TOTAL_STEPS,
    ratio: (currentStep + 1) / ONBOARDING_TOTAL_STEPS,
  };
}

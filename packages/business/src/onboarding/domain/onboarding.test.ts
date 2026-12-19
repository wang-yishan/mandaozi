import { describe, expect, it } from "bun:test";

import {
  clampOnboardingStep,
  getOnboardingProgress,
  isOnboardingFirstStep,
  isOnboardingLastStep,
  nextOnboardingStep,
  ONBOARDING_GOALS,
  ONBOARDING_LAST_STEP,
  prevOnboardingStep,
} from "./onboarding";

describe("onboarding domain", () => {
  it("exposes goals", () => {
    expect(ONBOARDING_GOALS).toEqual(["Travel", "HSK", "Conversation", "Culture"]);
  });

  it("clamps steps", () => {
    expect(clampOnboardingStep(-1)).toBe(0);
    expect(clampOnboardingStep(1.8)).toBe(1);
    expect(clampOnboardingStep(99)).toBe(ONBOARDING_LAST_STEP);
  });

  it("moves steps safely", () => {
    expect(nextOnboardingStep(0)).toBe(1);
    expect(nextOnboardingStep(2)).toBe(2);
    expect(prevOnboardingStep(2)).toBe(1);
    expect(prevOnboardingStep(0)).toBe(0);
  });

  it("detects first/last step", () => {
    expect(isOnboardingFirstStep(0)).toBe(true);
    expect(isOnboardingFirstStep(1)).toBe(false);
    expect(isOnboardingLastStep(2)).toBe(true);
    expect(isOnboardingLastStep(1)).toBe(false);
  });

  it("returns progress", () => {
    expect(getOnboardingProgress(0)).toEqual({
      currentStep: 0,
      totalSteps: 3,
      ratio: 1 / 3,
    });
    expect(getOnboardingProgress(2).ratio).toBe(1);
  });
});

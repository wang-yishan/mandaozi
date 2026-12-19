import { describe, expect, it } from "bun:test";

import {
  cycleProfileLevel,
  DEFAULT_PROFILE_PREFERENCES,
  isDailyGoalMinutes,
  toggleProfileLanguage,
} from "./preferences";

describe("profile preferences domain", () => {
  it("exposes default preferences", () => {
    expect(DEFAULT_PROFILE_PREFERENCES).toEqual({
      level: "Beginner · HSK 1–2",
      dailyGoal: 10,
      reminders: true,
      sound: true,
      language: "Indonesian / English",
    });
  });

  it("validates daily goal options", () => {
    expect(isDailyGoalMinutes(5)).toBe(true);
    expect(isDailyGoalMinutes(10)).toBe(true);
    expect(isDailyGoalMinutes(15)).toBe(true);
    expect(isDailyGoalMinutes(20)).toBe(false);
  });

  it("cycles levels", () => {
    expect(cycleProfileLevel("Beginner · HSK 1–2")).toBe("Elementary · HSK 3");
    expect(cycleProfileLevel("Elementary · HSK 3")).toBe("Intermediate");
    expect(cycleProfileLevel("Intermediate")).toBe("Beginner · HSK 1–2");
  });

  it("toggles language", () => {
    expect(toggleProfileLanguage("Indonesian / English")).toBe(
      "English / Indonesian",
    );
    expect(toggleProfileLanguage("English / Indonesian")).toBe(
      "Indonesian / English",
    );
  });
});

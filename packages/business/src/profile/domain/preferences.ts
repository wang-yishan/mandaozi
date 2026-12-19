export const DAILY_GOAL_OPTIONS = [5, 10, 15] as const;
export type DailyGoalMinutes = (typeof DAILY_GOAL_OPTIONS)[number];

export const PROFILE_LEVELS = [
  "Beginner · HSK 1–2",
  "Elementary · HSK 3",
  "Intermediate",
] as const;
export type ProfileLevel = (typeof PROFILE_LEVELS)[number];

export const PROFILE_LANGUAGES = [
  "Indonesian / English",
  "English / Indonesian",
] as const;
export type ProfileLanguage = (typeof PROFILE_LANGUAGES)[number];

export type ProfilePreferences = {
  level: ProfileLevel;
  dailyGoal: DailyGoalMinutes;
  reminders: boolean;
  sound: boolean;
  language: ProfileLanguage;
};

export const DEFAULT_PROFILE_PREFERENCES: ProfilePreferences = {
  level: "Beginner · HSK 1–2",
  dailyGoal: 10,
  reminders: true,
  sound: true,
  language: "Indonesian / English",
};

export function isDailyGoalMinutes(value: number): value is DailyGoalMinutes {
  return (DAILY_GOAL_OPTIONS as readonly number[]).includes(value);
}

export function cycleProfileLevel(current: ProfileLevel): ProfileLevel {
  const idx = PROFILE_LEVELS.indexOf(current);
  if (idx < 0) return PROFILE_LEVELS[0];
  return PROFILE_LEVELS[(idx + 1) % PROFILE_LEVELS.length];
}

export function toggleProfileLanguage(current: ProfileLanguage): ProfileLanguage {
  return current === "Indonesian / English"
    ? "English / Indonesian"
    : "Indonesian / English";
}

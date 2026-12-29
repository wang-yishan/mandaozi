import type {
  LearningCalendarCell,
  LearningCalendarSummary,
  LearningDay,
} from "../../types/calendar";

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SEED_XP_RATIOS = [0.6, 0.8, 1, 0.7, 0.9, 1, 0.5] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateKey(
  year: number,
  monthIndex: number,
  day: number,
): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function toMonthKey(year: number, monthIndex: number): string {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function parseDateKey(key: string): {
  year: number;
  month: number;
  day: number;
} {
  if (!DATE_KEY_PATTERN.test(key)) {
    return { year: 0, month: 0, day: 0 };
  }
  const [year, month, day] = key.split("-").map(Number);
  return { year, month: month - 1, day };
}

export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number,
): { year: number; month: number } {
  const shifted = new Date(Date.UTC(year, monthIndex + delta, 1));
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() };
}

export function addUtcDays(dateKey: string, deltaDays: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const shifted = new Date(Date.UTC(year, month, day + deltaDays));
  return toDateKey(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  );
}

export function getLearningDayFillPercent(
  xp: number,
  targetXp: number,
): number {
  if (xp <= 0 || targetXp <= 0) return 0;
  return Math.min(100, Math.round((xp / targetXp) * 100));
}

export function buildLearningDayRecord(input: {
  date: string;
  xp: number;
  targetXp: number;
  missions: readonly string[];
}): LearningDay {
  return {
    date: input.date,
    xp: Math.max(0, Math.round(input.xp)),
    targetXp: Math.max(1, Math.round(input.targetXp)),
    missions: [...input.missions],
  };
}

export function isLearningDay(value: unknown): value is LearningDay {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.date === "string" &&
    DATE_KEY_PATTERN.test(candidate.date) &&
    typeof candidate.xp === "number" &&
    Number.isFinite(candidate.xp) &&
    typeof candidate.targetXp === "number" &&
    Number.isFinite(candidate.targetXp) &&
    Array.isArray(candidate.missions) &&
    candidate.missions.every((mission) => typeof mission === "string")
  );
}

/**
 * Builds a Monday-first calendar grid for one month. Empty leading slots are
 * represented by null so the grid keeps a stable 7-column layout.
 */
export function buildMonthCalendarCells(input: {
  year: number;
  month: number;
  history: Record<string, LearningDay>;
  todayKey: string;
  targetXp: number;
}): (LearningCalendarCell | null)[] {
  const { year, month, history, todayKey, targetXp } = input;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const leading: null[] = Array.from({ length: firstOffset }, () => null);
  const days: LearningCalendarCell[] = Array.from(
    { length: daysInMonth },
    (_, index) => {
      const day = index + 1;
      const date = toDateKey(year, month, day);
      const record = history[date];
      const xp = record?.xp ?? 0;
      const dayTarget = record?.targetXp ?? targetXp;
      const fillPercent = getLearningDayFillPercent(xp, dayTarget);
      return {
        date,
        day,
        xp,
        targetXp: dayTarget,
        fillPercent,
        isToday: date === todayKey,
        isFuture: date > todayKey,
        goalReached: fillPercent >= 100,
      };
    },
  );
  return [...leading, ...days];
}

export function summarizeLearningMonth(
  records: readonly LearningDay[],
): LearningCalendarSummary {
  return records.reduce<LearningCalendarSummary>(
    (summary, record) => ({
      totalXp: summary.totalXp + Math.max(0, record.xp),
      activeDays: summary.activeDays + (record.xp > 0 ? 1 : 0),
      goalReachedDays:
        summary.goalReachedDays +
        (getLearningDayFillPercent(record.xp, record.targetXp) >= 100 ? 1 : 0),
    }),
    { totalXp: 0, activeDays: 0, goalReachedDays: 0 },
  );
}

/** Deterministic starter history aligned with the learner's current streak. */
export function seedLearningHistory(input: {
  todayKey: string;
  streakDays: number;
  targetXp: number;
}): Record<string, LearningDay> {
  const { todayKey, streakDays, targetXp } = input;
  const days = Math.max(0, Math.min(Math.floor(streakDays), 60));
  const target = Math.max(1, Math.round(targetXp));
  const history: Record<string, LearningDay> = {};

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addUtcDays(todayKey, -offset);
    const ratio = SEED_XP_RATIOS[offset % SEED_XP_RATIOS.length];
    history[date] = buildLearningDayRecord({
      date,
      xp: Math.round(target * ratio),
      targetXp: target,
      missions: [],
    });
  }

  return history;
}

const DEMO_XP_RATIOS = [
  1, 0.45, 0.8, 0, 1, 0.6, 0.25, 1, 0.7, 0, 0.9, 0.5, 1, 0.35, 0.75,
] as const;

/**
 * Demo history for visual preview: fills recent days in the current month with
 * varied XP levels (full/partial/empty) so the calendar water effect is visible.
 */
export function seedDemoLearningHistory(input: {
  todayKey: string;
  targetXp: number;
  days?: number;
}): Record<string, LearningDay> {
  const { todayKey, targetXp, days = 18 } = input;
  const parsed = parseDateKey(todayKey);
  const monthStart = toDateKey(parsed.year, parsed.month, 1);
  const target = Math.max(1, Math.round(targetXp));
  const count = Math.max(1, Math.min(Math.floor(days), parsed.day));
  const history: Record<string, LearningDay> = {};

  for (let i = 0; i < count; i += 1) {
    const date = addUtcDays(todayKey, -(count - 1 - i));
    if (date < monthStart) continue;
    const ratio = DEMO_XP_RATIOS[i % DEMO_XP_RATIOS.length];
    const xp = Math.round(target * ratio);
    history[date] = buildLearningDayRecord({
      date,
      xp,
      targetXp: target,
      missions: xp > 0 ? ["lesson"] : [],
    });
  }

  // Ensure today shows a clear in-progress fill for the preview.
  history[todayKey] = buildLearningDayRecord({
    date: todayKey,
    xp: Math.round(target * 0.65),
    targetXp: target,
    missions: ["lesson", "listen"],
  });

  return history;
}

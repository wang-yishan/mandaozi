import { describe, expect, it } from "bun:test";
import {
  addUtcDays,
  buildLearningDayRecord,
  buildMonthCalendarCells,
  getLearningDayFillPercent,
  isLearningDay,
  parseDateKey,
  seedDemoLearningHistory,
  seedLearningHistory,
  shiftMonth,
  summarizeLearningMonth,
  toDateKey,
  toMonthKey,
} from "./learning-calendar";

describe("learning calendar (pure)", () => {
  it("formats and parses date/month keys", () => {
    expect(toDateKey(2026, 0, 5)).toBe("2026-01-05");
    expect(toMonthKey(2026, 11)).toBe("2026-12");
    expect(parseDateKey("2026-12-29")).toEqual({
      year: 2026,
      month: 11,
      day: 29,
    });
  });

  it("shifts months across year boundaries and adds UTC days", () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
    expect(addUtcDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addUtcDays("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("computes clamped fill percentages", () => {
    expect(getLearningDayFillPercent(0, 70)).toBe(0);
    expect(getLearningDayFillPercent(35, 70)).toBe(50);
    expect(getLearningDayFillPercent(120, 70)).toBe(100);
    expect(getLearningDayFillPercent(10, 0)).toBe(0);
  });

  it("builds a Monday-first month grid with today/future/goal flags", () => {
    // 2026-12-01 is a Tuesday -> 1 leading empty cell, 31 days.
    const history = {
      "2026-12-01": { date: "2026-12-01", xp: 70, targetXp: 70, missions: [] },
      "2026-12-02": { date: "2026-12-02", xp: 30, targetXp: 70, missions: [] },
    };
    const cells = buildMonthCalendarCells({
      year: 2026,
      month: 11,
      history,
      todayKey: "2026-12-02",
      targetXp: 70,
    });

    expect(cells).toHaveLength(32);
    expect(cells[0]).toBeNull();
    expect(cells[1]?.date).toBe("2026-12-01");
    expect(cells[1]?.goalReached).toBe(true);
    expect(cells[2]?.isToday).toBe(true);
    expect(cells[2]?.fillPercent).toBe(43);
    expect(cells[3]?.isFuture).toBe(true);
    expect(cells[3]?.xp).toBe(0);
  });

  it("summarizes a month's XP, active days and completed targets", () => {
    const summary = summarizeLearningMonth([
      buildLearningDayRecord({
        date: "2026-12-01",
        xp: 70,
        targetXp: 70,
        missions: [],
      }),
      buildLearningDayRecord({
        date: "2026-12-02",
        xp: 20,
        targetXp: 70,
        missions: [],
      }),
      buildLearningDayRecord({
        date: "2026-12-03",
        xp: 0,
        targetXp: 70,
        missions: [],
      }),
    ]);
    expect(summary).toEqual({
      totalXp: 90,
      activeDays: 2,
      goalReachedDays: 1,
    });
  });

  it("seeds deterministic history for the current streak", () => {
    const history = seedLearningHistory({
      todayKey: "2026-12-29",
      streakDays: 3,
      targetXp: 70,
    });
    expect(Object.keys(history)).toEqual([
      "2026-12-27",
      "2026-12-28",
      "2026-12-29",
    ]);
    expect(history["2026-12-29"]?.targetXp).toBe(70);
    expect(Object.values(history).every((day) => day.xp > 0)).toBe(true);
    expect(
      seedLearningHistory({
        todayKey: "2026-12-29",
        streakDays: 0,
        targetXp: 70,
      }),
    ).toEqual({});
  });

  it("seeds demo history with varied fills for preview", () => {
    const history = seedDemoLearningHistory({
      todayKey: "2026-12-29",
      targetXp: 70,
      days: 10,
    });
    expect(Object.keys(history).length).toBeGreaterThanOrEqual(10);
    expect(history["2026-12-29"]).toEqual({
      date: "2026-12-29",
      xp: 46,
      targetXp: 70,
      missions: ["lesson", "listen"],
    });
    const values = Object.values(history);
    expect(values.some((d) => d.xp >= d.targetXp)).toBe(true);
    expect(values.some((d) => d.xp > 0 && d.xp < d.targetXp)).toBe(true);
    expect(values.some((d) => d.xp === 0)).toBe(true);
  });

  it("validates persisted learning day records", () => {
    expect(
      isLearningDay({
        date: "2026-12-29",
        xp: 40,
        targetXp: 70,
        missions: ["a"],
      }),
    ).toBe(true);
    expect(
      isLearningDay({ date: "29-12-2026", xp: 40, targetXp: 70, missions: [] }),
    ).toBe(false);
    expect(
      isLearningDay({
        date: "2026-12-29",
        xp: "40",
        targetXp: 70,
        missions: [],
      }),
    ).toBe(false);
    expect(isLearningDay(null)).toBe(false);
  });
});

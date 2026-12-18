import { describe, expect, it } from "bun:test";
import {
  averagePercent,
  completionRate,
  countsAsPresent,
  isGraduationEligible,
  overallProgressRate,
} from "./progress";

describe("isGraduationEligible", () => {
  it("returns true when all thresholds met", () => {
    expect(
      isGraduationEligible({
        attendanceRate: 90,
        assignmentCompletionRate: 85,
        assessmentScore: 80,
        minAttendanceRate: 80,
        minAssignmentCompletion: 80,
        minAssessmentScore: 70,
      }),
    ).toBe(true);
  });

  it("returns false when any threshold fails", () => {
    expect(
      isGraduationEligible({
        attendanceRate: 79,
        assignmentCompletionRate: 100,
        assessmentScore: 100,
        minAttendanceRate: 80,
        minAssignmentCompletion: 80,
        minAssessmentScore: 70,
      }),
    ).toBe(false);
  });
});

describe("class-delivery progress rules", () => {
  it("computes completion rate with default when nothing to track", () => {
    expect(completionRate(0, 0)).toBe(100);
    expect(completionRate(3, 4)).toBe(75);
  });

  it("treats present/late/excused as attended", () => {
    expect(countsAsPresent("present")).toBe(true);
    expect(countsAsPresent("late")).toBe(true);
    expect(countsAsPresent("excused")).toBe(true);
    expect(countsAsPresent("absent")).toBe(false);
  });

  it("averages assessment percents and computes overall progress", () => {
    expect(averagePercent([])).toBe(100);
    expect(averagePercent([80, 90, 100])).toBe(90);
    expect(
      overallProgressRate({
        attendanceRate: 100,
        assignmentCompletionRate: 80,
        assessmentScore: 90,
      }),
    ).toBe(90);
  });
});

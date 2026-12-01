import { describe, expect, it } from "bun:test";
import { isGraduationEligible } from "@/db/repositories/progress.repo";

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

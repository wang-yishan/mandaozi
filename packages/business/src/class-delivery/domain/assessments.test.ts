import { describe, expect, it } from "bun:test";
import { buildAssessmentResultCommand } from "./assessments";

describe("buildAssessmentResultCommand", () => {
  it("normalizes result payload", () => {
    expect(
      buildAssessmentResultCommand({
        assessmentId: "a1",
        enrollmentId: "e1",
        score: 80,
        passed: true,
        notes: "ok",
        classId: "c1",
      }),
    ).toEqual({
      assessmentId: "a1",
      enrollmentId: "e1",
      score: 80,
      passed: true,
      notes: "ok",
      classId: "c1",
    });
  });
});

import { describe, expect, it } from "bun:test";
import { buildStudentAssessmentSubmission } from "./assessment-submission";

describe("buildStudentAssessmentSubmission", () => {
  it("creates a review-pending submission payload", () => {
    expect(
      buildStudentAssessmentSubmission({
        assessmentId: "a1",
        enrollmentId: "e1",
        answer: "ni hao",
      }),
    ).toEqual({
      assessmentId: "a1",
      enrollmentId: "e1",
      score: 0,
      passed: false,
      notes: "STUDENT_ANSWER: ni hao",
    });
  });
});

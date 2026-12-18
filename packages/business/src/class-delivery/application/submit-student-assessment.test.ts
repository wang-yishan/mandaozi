import { describe, expect, it } from "bun:test";
import { submitStudentAssessmentAttempt } from "./submit-student-assessment";

describe("submitStudentAssessmentAttempt", () => {
  const basePorts = {
    async getEnrollment() {
      return { id: "e1" };
    },
    async listAssessments() {
      return [{ id: "a1", classId: "c1", status: "published" }];
    },
    async recordSubmission(input: unknown) {
      return { recorded: input };
    },
  };

  it("records a valid published assessment submission", async () => {
    const result = await submitStudentAssessmentAttempt(basePorts, {
      userId: "u1",
      classId: "c1",
      assessmentId: "a1",
      answer: "ni hao",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.value as { recorded: unknown }).recorded).toEqual({
        assessmentId: "a1",
        enrollmentId: "e1",
        score: 0,
        passed: false,
        notes: "STUDENT_ANSWER: ni hao",
      });
    }
  });

  it("rejects when enrollment missing", async () => {
    const result = await submitStudentAssessmentAttempt(
      {
        ...basePorts,
        async getEnrollment() {
          return null;
        },
      },
      { userId: "u1", classId: "c1", assessmentId: "a1", answer: "x" },
    );
    expect(result).toEqual({ ok: false, reason: "ACTIVE_ENROLLMENT_REQUIRED" });
  });

  it("rejects unpublished assessment", async () => {
    const result = await submitStudentAssessmentAttempt(
      {
        ...basePorts,
        async listAssessments() {
          return [{ id: "a1", classId: "c1", status: "draft" }];
        },
      },
      { userId: "u1", classId: "c1", assessmentId: "a1", answer: "x" },
    );
    expect(result).toEqual({ ok: false, reason: "ASSESSMENT_NOT_OPEN" });
  });
});

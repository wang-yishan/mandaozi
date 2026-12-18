import { describe, expect, it } from "bun:test";
import {
  buildAssignmentSubmissionCommand,
  buildSubmissionReviewCommand,
} from "./submissions";

describe("submission domain commands", () => {
  it("builds review command", () => {
    expect(
      buildSubmissionReviewCommand({
        submissionId: "s1",
        classId: "c1",
        score: 90,
        feedback: "good",
        status: "reviewed",
        reviewedBy: "admin1",
      }),
    ).toEqual({
      submissionId: "s1",
      score: 90,
      feedback: "good",
      reviewedBy: "admin1",
      status: "reviewed",
    });
  });

  it("builds assignment submission command", () => {
    expect(
      buildAssignmentSubmissionCommand({
        assignmentId: "a1",
        content: "answer",
        fileUrl: null,
        userId: "u1",
      }),
    ).toEqual({
      assignmentId: "a1",
      content: "answer",
      fileUrl: null,
      userId: "u1",
    });
  });
});

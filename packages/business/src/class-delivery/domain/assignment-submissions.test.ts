import { describe, expect, it } from "bun:test";
import {
  buildAssignmentSubmissionPatch,
  buildAssignmentSubmissionRow,
  buildSubmissionReviewPatch,
  isAssignmentOpen,
  submissionStatusFor,
} from "./assignment-submissions";

describe("assignment submission domain", () => {
  it("checks assignment open status", () => {
    expect(isAssignmentOpen("published")).toBe(true);
    expect(isAssignmentOpen("draft")).toBe(false);
  });

  it("computes late/submitted status", () => {
    const dueAt = new Date("2026-01-02T00:00:00Z");
    expect(
      submissionStatusFor({
        submittedAt: new Date("2026-01-01T00:00:00Z"),
        dueAt,
      }),
    ).toBe("submitted");
    expect(
      submissionStatusFor({
        submittedAt: new Date("2026-01-03T00:00:00Z"),
        dueAt,
      }),
    ).toBe("late");
  });

  it("builds row and patch", () => {
    const submittedAt = new Date("2026-01-03T00:00:00Z");
    const dueAt = new Date("2026-01-02T00:00:00Z");
    const row = buildAssignmentSubmissionRow({
      id: "sub1",
      assignmentId: "a1",
      enrollmentId: "e1",
      content: "hi",
      submittedAt,
      dueAt,
    });
    expect(row.status).toBe("late");
    expect(row.score).toBeNull();

    const patch = buildAssignmentSubmissionPatch({
      content: "updated",
      submittedAt,
      dueAt,
    });
    expect(patch.status).toBe("late");
    expect(patch.content).toBe("updated");
  });
});

describe("buildSubmissionReviewPatch", () => {
  it("defaults status to reviewed", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(
      buildSubmissionReviewPatch({ reviewedBy: "admin1", score: 90, now }),
    ).toEqual({
      score: 90,
      feedback: null,
      reviewedBy: "admin1",
      reviewedAt: now,
      status: "reviewed",
      updatedAt: now,
    });
  });
});

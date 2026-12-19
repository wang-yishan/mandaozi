import { describe, expect, it } from "bun:test";
import { reviewAssignmentSubmission } from "./review-submission";

describe("reviewAssignmentSubmission", () => {
  it("builds command and delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await reviewAssignmentSubmission(
      { async reviewSubmission(command) { calls.push(command); return { ok: true }; } },
      { submissionId: "s1", classId: "c1", score: 90, feedback: "Good", reviewedBy: "admin1", status: "graded" },
    );
    expect(result).toEqual({ ok: true });
    expect(calls[0]).toMatchObject({ submissionId: "s1", score: 90, reviewedBy: "admin1" });
  });
});

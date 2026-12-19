import { describe, expect, it } from "bun:test";
import { recordClassAssessmentResult } from "./record-assessment-result";

describe("recordClassAssessmentResult", () => {
  it("builds command and delegates persistence to port", async () => {
    const calls: unknown[] = [];
    const result = await recordClassAssessmentResult(
      {
        async recordAssessmentResult(command) {
          calls.push(command);
          return { ok: true };
        },
      },
      {
        classId: "c1",
        assessmentId: "a1",
        enrollmentId: "e1",
        score: 88,
        passed: true,
        notes: "good",
      },
    );

    expect(result).toEqual({ ok: true });
    expect(calls).toEqual([
      {
        classId: "c1",
        assessmentId: "a1",
        enrollmentId: "e1",
        score: 88,
        passed: true,
        notes: "good",
      },
    ]);
  });
});

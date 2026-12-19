import { describe, expect, it } from "bun:test";
import { upsertClassGraduationRequirements } from "./upsert-graduation-requirements";

describe("upsertClassGraduationRequirements", () => {
  it("delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await upsertClassGraduationRequirements(
      {
        async upsertGraduationRequirements(input) {
          calls.push(input);
          return { ok: true };
        },
      },
      {
        classId: "c1",
        minAttendanceRate: 80,
        minAssignmentCompletion: 70,
        minAssessmentScore: 75,
        requireInstructorApproval: false,
      },
    );
    expect(result).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
  });
});

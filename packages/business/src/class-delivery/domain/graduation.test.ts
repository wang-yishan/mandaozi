import { describe, expect, it } from "bun:test";
import {
  buildGraduationRequirementsPatch,
  buildGraduationRequirementsRow,
} from "./graduation";

describe("graduation requirements domain", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  const input = {
    classId: "c1",
    minAttendanceRate: 80,
    minAssignmentCompletion: 70,
    minAssessmentScore: 60,
    requireInstructorApproval: true,
  };

  it("builds row for insert", () => {
    expect(buildGraduationRequirementsRow({ ...input, id: "g1", now })).toEqual(
      {
        id: "g1",
        ...input,
        createdAt: now,
        updatedAt: now,
      },
    );
  });

  it("builds patch for update", () => {
    expect(buildGraduationRequirementsPatch({ ...input, now })).toEqual({
      ...input,
      updatedAt: now,
    });
  });
});

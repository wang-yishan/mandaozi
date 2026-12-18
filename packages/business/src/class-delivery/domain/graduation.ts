import type { GraduationRequirementsInput } from "./schema";

export function buildGraduationRequirementsRow(
  input: GraduationRequirementsInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    classId: input.classId,
    minAttendanceRate: input.minAttendanceRate,
    minAssignmentCompletion: input.minAssignmentCompletion,
    minAssessmentScore: input.minAssessmentScore,
    requireInstructorApproval: input.requireInstructorApproval,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildGraduationRequirementsPatch(
  input: GraduationRequirementsInput & { now: Date },
) {
  return {
    classId: input.classId,
    minAttendanceRate: input.minAttendanceRate,
    minAssignmentCompletion: input.minAssignmentCompletion,
    minAssessmentScore: input.minAssessmentScore,
    requireInstructorApproval: input.requireInstructorApproval,
    updatedAt: input.now,
  };
}

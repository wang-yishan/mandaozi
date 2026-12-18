import type { AssessmentResultRecordInput } from "./schema";

export function buildAssessmentResultCommand(
  input: AssessmentResultRecordInput,
) {
  return {
    assessmentId: input.assessmentId,
    enrollmentId: input.enrollmentId,
    score: input.score,
    passed: input.passed,
    notes: input.notes,
    classId: input.classId,
  };
}

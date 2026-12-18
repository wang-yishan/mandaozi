export interface StudentAssessmentSubmissionInput {
  assessmentId: string;
  enrollmentId: string;
  answer: string;
}

/**
 * Student submission records an attempt for instructor review.
 * Score/passed are finalized by instructor/admin review.
 */
export function buildStudentAssessmentSubmission(
  input: StudentAssessmentSubmissionInput,
) {
  return {
    assessmentId: input.assessmentId,
    enrollmentId: input.enrollmentId,
    score: 0,
    passed: false,
    notes: `STUDENT_ANSWER: ${input.answer}`,
  };
}

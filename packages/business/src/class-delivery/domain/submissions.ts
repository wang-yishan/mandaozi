import type {
  AssignmentSubmissionInput,
  SubmissionReviewInput,
} from "./schema";

export function buildSubmissionReviewCommand(
  input: SubmissionReviewInput & { reviewedBy: string },
) {
  return {
    submissionId: input.submissionId,
    score: input.score,
    feedback: input.feedback,
    reviewedBy: input.reviewedBy,
    status: input.status,
  };
}

export function buildAssignmentSubmissionCommand(
  input: AssignmentSubmissionInput & { userId: string },
) {
  return {
    assignmentId: input.assignmentId,
    content: input.content,
    fileUrl: input.fileUrl,
    userId: input.userId,
  };
}

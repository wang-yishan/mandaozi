import { buildSubmissionReviewCommand } from "../domain/submissions";
import type { SubmissionReviewInput } from "../domain/schema";

export interface SubmissionReviewWritePort {
  reviewSubmission(command: ReturnType<typeof buildSubmissionReviewCommand>): Promise<unknown>;
}

export async function reviewAssignmentSubmission(
  port: SubmissionReviewWritePort,
  input: SubmissionReviewInput & { reviewedBy: string },
) {
  const command = buildSubmissionReviewCommand(input);
  return port.reviewSubmission(command);
}

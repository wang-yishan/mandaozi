import { buildAssignmentSubmissionCommand } from "../domain/submissions";
import type { AssignmentSubmissionInput } from "../domain/schema";

export interface AssignmentSubmissionWritePort {
  submitAssignment(command: ReturnType<typeof buildAssignmentSubmissionCommand>): Promise<unknown>;
}

export async function submitClassAssignment(
  port: AssignmentSubmissionWritePort,
  input: AssignmentSubmissionInput & { userId: string },
) {
  const command = buildAssignmentSubmissionCommand(input);
  return port.submitAssignment(command);
}

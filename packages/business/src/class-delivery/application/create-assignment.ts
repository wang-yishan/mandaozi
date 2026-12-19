import { buildAssignmentCreateCommand } from "../domain/assignments";
import type { AssignmentCreateInput } from "../domain/schema";

export interface AssignmentWritePort {
  createAssignment(command: ReturnType<typeof buildAssignmentCreateCommand>): Promise<unknown>;
}

export async function createClassAssignment(
  port: AssignmentWritePort,
  input: AssignmentCreateInput & { createdBy: string },
) {
  const command = buildAssignmentCreateCommand(input);
  return port.createAssignment(command);
}

import type { AssignmentStatus } from "../domain/schema";

export interface AssignmentStatusWritePort {
  setAssignmentStatus(assignmentId: string, status: AssignmentStatus): Promise<unknown>;
}

export async function setClassAssignmentStatus(
  port: AssignmentStatusWritePort,
  input: { assignmentId: string; status: AssignmentStatus },
) {
  return port.setAssignmentStatus(input.assignmentId, input.status);
}

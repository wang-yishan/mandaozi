import { buildAssessmentResultCommand } from "../domain/assessments";
import type { AssessmentResultRecordInput } from "../domain/schema";

export interface AssessmentResultWritePort {
  recordAssessmentResult(command: ReturnType<typeof buildAssessmentResultCommand>): Promise<unknown>;
}

export async function recordClassAssessmentResult(
  port: AssessmentResultWritePort,
  input: AssessmentResultRecordInput,
) {
  const command = buildAssessmentResultCommand(input);
  return port.recordAssessmentResult(command);
}

import { buildClassAssessmentCommand } from "../domain/class-assessments";
import type { ClassAssessmentCreateInput } from "../domain/schema";

export interface ClassAssessmentWritePort {
  createClassAssessment(
    command: ReturnType<typeof buildClassAssessmentCommand>,
  ): Promise<unknown>;
}

export async function createClassAssessmentRecord(
  port: ClassAssessmentWritePort,
  input: ClassAssessmentCreateInput,
) {
  const command = buildClassAssessmentCommand(input);
  return port.createClassAssessment(command);
}

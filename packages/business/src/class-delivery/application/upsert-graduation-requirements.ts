import type { GraduationRequirementsInput } from "../domain/schema";

export interface GraduationRequirementsWritePort {
  upsertGraduationRequirements(input: GraduationRequirementsInput): Promise<unknown>;
}

export async function upsertClassGraduationRequirements(
  port: GraduationRequirementsWritePort,
  input: GraduationRequirementsInput,
) {
  return port.upsertGraduationRequirements(input);
}

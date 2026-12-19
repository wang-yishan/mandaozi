import { buildCurriculumCommand } from "../domain/catalog-commands";
import type { CurriculumInput } from "../domain/schema";

export interface CurriculumWritePort {
  createCurriculum(command: ReturnType<typeof buildCurriculumCommand>, adminId: string): Promise<unknown>;
  updateCurriculum(id: string, command: ReturnType<typeof buildCurriculumCommand>): Promise<unknown>;
}

export async function createCurriculumRecord(
  port: Pick<CurriculumWritePort, "createCurriculum">,
  input: CurriculumInput & { adminId: string },
) {
  const { adminId, ...data } = input;
  return port.createCurriculum(buildCurriculumCommand(data), adminId);
}

export async function updateCurriculumRecord(
  port: Pick<CurriculumWritePort, "updateCurriculum">,
  input: { id: string; data: CurriculumInput },
) {
  return port.updateCurriculum(input.id, buildCurriculumCommand(input.data));
}

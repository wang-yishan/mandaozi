import { buildProgramCommand } from "../domain/catalog-commands";
import type { ProgramInput } from "../domain/schema";

export interface ProgramWritePort {
  createProgram(command: ReturnType<typeof buildProgramCommand>, adminId: string): Promise<unknown>;
  updateProgram(id: string, command: ReturnType<typeof buildProgramCommand>): Promise<unknown>;
}

export async function createProgramRecord(
  port: Pick<ProgramWritePort, "createProgram">,
  input: ProgramInput & { adminId: string },
) {
  const { adminId, ...data } = input;
  return port.createProgram(buildProgramCommand(data), adminId);
}

export async function updateProgramRecord(
  port: Pick<ProgramWritePort, "updateProgram">,
  input: { id: string; data: ProgramInput },
) {
  return port.updateProgram(input.id, buildProgramCommand(input.data));
}

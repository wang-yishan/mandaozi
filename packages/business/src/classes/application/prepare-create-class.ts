import { normalizeClassCode } from "../domain/code";
import type { ClassReaderPort } from "../ports";
import type { ClassUpsertCommand } from "./prepare-update-class";

export interface PreparedCreateClass {
  normalizedCode: string;
  command: ClassUpsertCommand & { code: string; name: string };
}

export async function prepareCreateClass(
  port: Pick<ClassReaderPort, "isCodeTaken">,
  input: { command: ClassUpsertCommand },
): Promise<PreparedCreateClass> {
  const normalizedCode = normalizeClassCode(input.command.code);
  const taken = await port.isCodeTaken(normalizedCode);
  if (taken) throw new Error("Class code already exists");

  return {
    normalizedCode,
    command: {
      ...input.command,
      name: input.command.name.trim(),
      code: normalizedCode,
    },
  };
}

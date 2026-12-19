import { normalizeClassCode } from "../domain/code";
import { assertClassEditable } from "../domain/lifecycle";
import type { ClassReaderPort } from "../ports";
import type { ClassLevel, ClassStatus } from "../types";

export interface ClassUpsertCommand {
  name: string;
  code: string;
  programId?: string | null;
  batchId?: string | null;
  curriculumId?: string | null;
  description: string;
  learningObjectives: string;
  programDurationValue: number;
  programDurationUnit: "months";
  startDate: string;
  endDate: string;
  maxStudentCapacity: number;
  level: ClassLevel;
  status: Exclude<ClassStatus, "archived">;
  instructorIds: string[];
  students: Array<{
    studentType: "user" | "intensive_registration";
    userId: string | null;
    intensiveRegistrationId: string | null;
  }>;
}

export interface PreparedUpdateClass {
  classId: string;
  normalizedCode: string;
  command: ClassUpsertCommand & { code: string; name: string };
}

export async function prepareUpdateClass(
  port: ClassReaderPort,
  input: { classId: string; command: ClassUpsertCommand },
): Promise<PreparedUpdateClass> {
  const existing = await port.getById(input.classId);
  if (!existing) throw new Error("Class not found");
  assertClassEditable(existing.status);

  const normalizedCode = normalizeClassCode(input.command.code);
  const taken = await port.isCodeTaken(normalizedCode, input.classId);
  if (taken) throw new Error("Class code already exists");

  return {
    classId: input.classId,
    normalizedCode,
    command: {
      ...input.command,
      name: input.command.name.trim(),
      code: normalizedCode,
    },
  };
}

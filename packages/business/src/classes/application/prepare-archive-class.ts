import { canArchiveClass } from "../domain/lifecycle";
import type { ClassReaderPort } from "../ports";

export interface PrepareArchiveClassResult {
  classId: string;
  shouldArchive: boolean;
}

export async function prepareArchiveClass(
  port: Pick<ClassReaderPort, "getById">,
  input: { classId: string },
): Promise<PrepareArchiveClassResult> {
  const existing = await port.getById(input.classId);
  if (!existing) throw new Error("Class not found");
  return {
    classId: input.classId,
    shouldArchive: canArchiveClass(existing.status),
  };
}

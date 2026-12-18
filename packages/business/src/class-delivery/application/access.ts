import { canAccessClassContent } from "../domain/lifecycle";
import type { EnrollmentAccessReader } from "../ports";

export async function hasActiveEnrollmentAccess(
  reader: EnrollmentAccessReader,
  userId: string,
  classId: string,
): Promise<boolean> {
  const record = await reader.getAccessRecord(userId, classId);
  return canAccessClassContent(record);
}

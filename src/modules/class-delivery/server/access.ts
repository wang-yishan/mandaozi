import { canAccessClassContent } from "@/db/repositories/enrollments.repo";

export async function requireActiveEnrollmentAccess(
  userId: string,
  classId: string,
) {
  const ok = await canAccessClassContent(userId, classId);
  if (!ok) throw new Error("ACCESS_DENIED: active enrollment required");
  return true;
}

export { canAccessClassContent };

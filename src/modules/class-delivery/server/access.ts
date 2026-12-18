import { getEnrollmentAccessRecord } from "@/db/repositories/enrollments.repo";
import { hasActiveEnrollmentAccess } from "@mandaozi/business/class-delivery";

const enrollmentAccessReader = {
  getAccessRecord: getEnrollmentAccessRecord,
};

export async function requireActiveEnrollmentAccess(
  userId: string,
  classId: string,
) {
  const ok = await hasActiveEnrollmentAccess(
    enrollmentAccessReader,
    userId,
    classId,
  );
  if (!ok) throw new Error("ACCESS_DENIED: active enrollment required");
  return true;
}

export { canAccessClassContent } from "@/db/repositories/enrollments.repo";

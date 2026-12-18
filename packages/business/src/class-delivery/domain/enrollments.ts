import {
  buildInitialEnrollmentTimestamps,
  normalizeEnrollmentStatus,
} from "./lifecycle";
import type { EnrollmentCreateInput } from "./schema";

export function buildEnrollmentCreateCommand(
  input: EnrollmentCreateInput & { adminId: string; now: Date; id: string },
) {
  const status = normalizeEnrollmentStatus(input.status);
  const timestamps = buildInitialEnrollmentTimestamps({
    status,
    now: input.now,
  });
  return {
    id: input.id,
    classId: input.classId,
    studentType: input.studentType,
    userId: input.userId ?? null,
    intensiveRegistrationId: input.intensiveRegistrationId ?? null,
    studentName: input.studentName,
    studentPhone: input.studentPhone ?? null,
    studentEmail: input.studentEmail ?? null,
    status,
    enrolledAt: input.now,
    ...timestamps,
    assignedBy: input.adminId,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

import {
  buildEnrollmentStatusPatch,
  type EnrollmentStatusPatch,
} from "../domain/lifecycle";
import type { EnrollmentStatusWriter } from "./change-enrollment-status";

export async function activateEnrollment(
  writer: EnrollmentStatusWriter,
  input: { enrollmentId: string; adminId?: string; now?: Date },
): Promise<unknown> {
  // Preserve existing behavior: activate sets status/activatedAt but not accessGrantedAt.
  const now = input.now ?? new Date();
  const patch: EnrollmentStatusPatch = {
    status: "active",
    updatedAt: now,
    activatedAt: now,
    ...(input.adminId ? { assignedBy: input.adminId } : {}),
  };
  return writer.applyStatusPatch(input.enrollmentId, patch);
}

export async function grantEnrollmentAccess(
  writer: EnrollmentStatusWriter,
  input: { enrollmentId: string; adminId?: string; now?: Date },
): Promise<unknown> {
  const patch = buildEnrollmentStatusPatch({
    status: "active",
    now: input.now ?? new Date(),
    adminId: input.adminId,
  });
  return writer.applyStatusPatch(input.enrollmentId, patch);
}

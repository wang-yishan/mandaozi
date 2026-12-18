import {
  buildEnrollmentStatusPatch,
  type EnrollmentStatus,
  type EnrollmentStatusPatch,
} from "../domain/lifecycle";

export interface EnrollmentStatusWriter {
  applyStatusPatch(
    enrollmentId: string,
    patch: EnrollmentStatusPatch,
  ): Promise<unknown>;
}

export async function changeEnrollmentStatus(
  writer: EnrollmentStatusWriter,
  input: {
    enrollmentId: string;
    status: EnrollmentStatus;
    adminId?: string;
    now?: Date;
  },
): Promise<unknown> {
  const patch = buildEnrollmentStatusPatch({
    status: input.status,
    now: input.now ?? new Date(),
    adminId: input.adminId,
  });
  return writer.applyStatusPatch(input.enrollmentId, patch);
}

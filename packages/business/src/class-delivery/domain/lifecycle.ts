export const ENROLLMENT_STATUSES = [
  "pending",
  "active",
  "completed",
  "dropped",
  "cancelled",
] as const;

export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export interface EnrollmentAccessRecord {
  status: EnrollmentStatus | string;
  accessGrantedAt: Date | string | null;
}

export interface EnrollmentStatusPatch {
  status: EnrollmentStatus;
  updatedAt: Date;
  activatedAt?: Date;
  accessGrantedAt?: Date | null;
  completedAt?: Date;
  assignedBy?: string;
}

/** Pure access rule: active enrollment with granted access can view class content. */
export function canAccessClassContent(
  enrollment: EnrollmentAccessRecord | null | undefined,
): boolean {
  if (!enrollment) return false;
  return enrollment.status === "active" && !!enrollment.accessGrantedAt;
}

/** Pure transition rule for enrollment status changes. */
export function buildEnrollmentStatusPatch(input: {
  status: EnrollmentStatus;
  now: Date;
  adminId?: string;
}): EnrollmentStatusPatch {
  const patch: EnrollmentStatusPatch = {
    status: input.status,
    updatedAt: input.now,
  };
  if (input.status === "active") {
    patch.activatedAt = input.now;
    patch.accessGrantedAt = input.now;
  }
  if (input.status === "completed") {
    patch.completedAt = input.now;
  }
  if (input.status === "dropped" || input.status === "cancelled") {
    patch.accessGrantedAt = null;
  }
  if (input.adminId) patch.assignedBy = input.adminId;
  return patch;
}

/** Initial timestamps for a newly created enrollment. */
export function buildInitialEnrollmentTimestamps(input: {
  status: EnrollmentStatus;
  now: Date;
}): {
  activatedAt: Date | null;
  accessGrantedAt: Date | null;
  completedAt: Date | null;
} {
  return {
    activatedAt: input.status === "active" ? input.now : null,
    accessGrantedAt: input.status === "active" ? input.now : null,
    completedAt: input.status === "completed" ? input.now : null,
  };
}

export function normalizeEnrollmentStatus(
  status?: EnrollmentStatus | null,
): EnrollmentStatus {
  return status ?? "pending";
}

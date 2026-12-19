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

export type LegacyClassStudentRow = {
  classId: string;
  studentType: "user" | "intensive_registration";
  userId?: string | null;
  intensiveRegistrationId?: string | null;
  studentName: string;
  studentPhone?: string | null;
  studentEmail?: string | null;
  assignedByAdminId?: string | null;
  createdAt?: Date | string | number | null;
};

export function buildBackfilledEnrollmentRow(input: {
  student: LegacyClassStudentRow;
  id: string;
  now: Date;
}) {
  const ts = input.student.createdAt ? new Date(input.student.createdAt) : input.now;
  return {
    id: input.id,
    classId: input.student.classId,
    studentType: input.student.studentType,
    userId: input.student.userId ?? null,
    intensiveRegistrationId: input.student.intensiveRegistrationId ?? null,
    studentName: input.student.studentName,
    studentPhone: input.student.studentPhone ?? null,
    studentEmail: input.student.studentEmail ?? null,
    status: "active" as const,
    enrolledAt: ts,
    activatedAt: ts,
    accessGrantedAt: ts,
    completedAt: null,
    assignedBy: input.student.assignedByAdminId ?? null,
    createdAt: ts,
    updatedAt: input.now,
  };
}

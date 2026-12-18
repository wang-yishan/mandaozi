import type { AttendanceMarkInput } from "./schema";

export interface AttendanceMarkCommand extends AttendanceMarkInput {
  markedBy: string;
}

export function buildAttendanceMarkCommand(
  input: AttendanceMarkInput & { markedBy: string },
): AttendanceMarkCommand {
  return {
    sessionId: input.sessionId,
    enrollmentId: input.enrollmentId,
    status: input.status,
    notes: input.notes,
    markedBy: input.markedBy,
  };
}

export interface AttendanceRecordInput {
  sessionId: string;
  enrollmentId: string;
  status: "present" | "late" | "absent" | "excused";
  notes?: string;
  markedBy: string;
}

function checkedInAtForStatus(
  status: AttendanceRecordInput["status"],
  now: Date,
): Date | null {
  return status === "present" || status === "late" ? now : null;
}

export function buildAttendanceRow(
  input: AttendanceRecordInput & { id: string; now: Date },
) {
  return {
    id: input.id,
    sessionId: input.sessionId,
    enrollmentId: input.enrollmentId,
    status: input.status,
    checkedInAt: checkedInAtForStatus(input.status, input.now),
    markedBy: input.markedBy,
    notes: input.notes ?? "",
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildAttendancePatch(
  input: AttendanceRecordInput & { now: Date },
) {
  return {
    status: input.status,
    notes: input.notes ?? "",
    markedBy: input.markedBy,
    checkedInAt: checkedInAtForStatus(input.status, input.now),
    updatedAt: input.now,
  };
}

import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  classAttendance,
  classEnrollments,
  classSchedules,
  classSessions,
} from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listSchedulesByClass(classId: string) {
  return db
    .select()
    .from(classSchedules)
    .where(eq(classSchedules.classId, classId))
    .orderBy(desc(classSchedules.createdAt))
    .all();
}

export async function createSchedule(input: {
  classId: string;
  title: string;
  dayOfWeek?: number | null;
  startTime?: string | null;
  endTime?: string | null;
  timezone?: string;
  meetingUrl?: string | null;
}) {
  const ts = now();
  const row = {
    id: id("sch"),
    classId: input.classId,
    title: input.title.trim(),
    dayOfWeek: input.dayOfWeek ?? null,
    startTime: input.startTime ?? null,
    endTime: input.endTime ?? null,
    timezone: input.timezone ?? "Asia/Jakarta",
    meetingUrl: input.meetingUrl ?? null,
    isActive: true,
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(classSchedules).values(row).run();
  return row;
}

export async function listSessionsByClass(classId: string) {
  return db
    .select()
    .from(classSessions)
    .where(eq(classSessions.classId, classId))
    .orderBy(desc(classSessions.startsAt))
    .all();
}

export async function createSession(input: {
  classId: string;
  scheduleId?: string | null;
  title: string;
  startsAt: string;
  endsAt: string;
  meetingUrl?: string | null;
  status?: string;
  notes?: string;
}) {
  const ts = now();
  const row = {
    id: id("sess"),
    classId: input.classId,
    scheduleId: input.scheduleId ?? null,
    title: input.title.trim(),
    startsAt: new Date(input.startsAt),
    endsAt: new Date(input.endsAt),
    meetingUrl: input.meetingUrl ?? null,
    status: input.status ?? "scheduled",
    notes: input.notes ?? "",
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(classSessions).values(row).run();
  return row;
}

export async function listAttendanceBySession(sessionId: string) {
  return db
    .select({
      id: classAttendance.id,
      sessionId: classAttendance.sessionId,
      enrollmentId: classAttendance.enrollmentId,
      status: classAttendance.status,
      checkedInAt: classAttendance.checkedInAt,
      notes: classAttendance.notes,
      studentName: classEnrollments.studentName,
      studentType: classEnrollments.studentType,
    })
    .from(classAttendance)
    .innerJoin(
      classEnrollments,
      eq(classAttendance.enrollmentId, classEnrollments.id),
    )
    .where(eq(classAttendance.sessionId, sessionId))
    .orderBy(asc(classEnrollments.studentName))
    .all();
}

export async function markAttendance(input: {
  sessionId: string;
  enrollmentId: string;
  status: "present" | "late" | "absent" | "excused";
  notes?: string;
  markedBy: string;
}) {
  const ts = now();
  const existing = await db
    .select({ id: classAttendance.id })
    .from(classAttendance)
    .where(
      and(
        eq(classAttendance.sessionId, input.sessionId),
        eq(classAttendance.enrollmentId, input.enrollmentId),
      ),
    )
    .get();
  if (existing) {
    await db
      .update(classAttendance)
      .set({
        status: input.status,
        notes: input.notes ?? "",
        markedBy: input.markedBy,
        checkedInAt:
          input.status === "present" || input.status === "late" ? ts : null,
        updatedAt: ts,
      })
      .where(eq(classAttendance.id, existing.id))
      .run();
    return db
      .select()
      .from(classAttendance)
      .where(eq(classAttendance.id, existing.id))
      .get();
  }
  const row = {
    id: id("att"),
    sessionId: input.sessionId,
    enrollmentId: input.enrollmentId,
    status: input.status,
    checkedInAt:
      input.status === "present" || input.status === "late" ? ts : null,
    markedBy: input.markedBy,
    notes: input.notes ?? "",
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(classAttendance).values(row).run();
  return row;
}

import {
  buildEnrollmentCreateCommand,
  buildEnrollmentStatusPatch,
  canAccessClassContent as canAccessEnrollment,
  type EnrollmentStatus as DomainEnrollmentStatus,
} from "@mandaozi/business/class-delivery";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { classEnrollments, classes, classStudents } from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export type EnrollmentStatus = DomainEnrollmentStatus;

export async function listEnrollmentsByClass(classId: string) {
  return db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.classId, classId))
    .orderBy(desc(classEnrollments.createdAt))
    .all();
}

export async function createEnrollment(
  input: {
    classId: string;
    studentType: "user" | "intensive_registration";
    userId?: string | null;
    intensiveRegistrationId?: string | null;
    studentName: string;
    studentPhone?: string | null;
    studentEmail?: string | null;
    status?: EnrollmentStatus;
  },
  adminId: string,
) {
  const ts = now();
  const row = buildEnrollmentCreateCommand({
    ...input,
    id: id("enr"),
    adminId,
    now: ts,
  });
  await db.insert(classEnrollments).values(row).run();
  return row;
}

export async function applyEnrollmentStatusPatch(
  enrollmentId: string,
  patch: ReturnType<typeof buildEnrollmentStatusPatch>,
) {
  await db
    .update(classEnrollments)
    .set(patch)
    .where(eq(classEnrollments.id, enrollmentId))
    .run();
  return db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.id, enrollmentId))
    .get();
}

export async function setEnrollmentStatus(
  enrollmentId: string,
  status: EnrollmentStatus,
  adminId?: string,
) {
  const patch = buildEnrollmentStatusPatch({ status, now: now(), adminId });
  return applyEnrollmentStatusPatch(enrollmentId, patch);
}

export async function activateEnrollment(
  enrollmentId: string,
  adminId: string,
) {
  const ts = now();
  await db
    .update(classEnrollments)
    .set({
      status: "active",
      activatedAt: ts,
      updatedAt: ts,
      assignedBy: adminId,
    })
    .where(eq(classEnrollments.id, enrollmentId))
    .run();
  return db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.id, enrollmentId))
    .get();
}

export async function grantEnrollmentAccess(
  enrollmentId: string,
  adminId: string,
) {
  const ts = now();
  await db
    .update(classEnrollments)
    .set({
      status: "active",
      activatedAt: ts,
      accessGrantedAt: ts,
      updatedAt: ts,
      assignedBy: adminId,
    })
    .where(eq(classEnrollments.id, enrollmentId))
    .run();
  return db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.id, enrollmentId))
    .get();
}

export async function backfillClassStudentsToEnrollments() {
  const students = await db.select().from(classStudents).all();
  let inserted = 0;
  for (const s of students as any[]) {
    const existing = await db
      .select({ id: classEnrollments.id })
      .from(classEnrollments)
      .where(
        and(
          eq(classEnrollments.classId, s.classId),
          s.studentType === "user"
            ? eq(classEnrollments.userId, s.userId)
            : eq(
                classEnrollments.intensiveRegistrationId,
                s.intensiveRegistrationId,
              ),
        ),
      )
      .get();
    if (existing) continue;
    const ts = s.createdAt ? new Date(s.createdAt) : now();
    await db
      .insert(classEnrollments)
      .values({
        id: id("enr"),
        classId: s.classId,
        studentType: s.studentType,
        userId: s.userId ?? null,
        intensiveRegistrationId: s.intensiveRegistrationId ?? null,
        studentName: s.studentName,
        studentPhone: s.studentPhone ?? null,
        studentEmail: s.studentEmail ?? null,
        status: "active",
        enrolledAt: ts,
        activatedAt: ts,
        accessGrantedAt: ts,
        completedAt: null,
        assignedBy: s.assignedByAdminId ?? null,
        createdAt: ts,
        updatedAt: now(),
      })
      .run();
    inserted++;
  }
  return { scanned: students.length, inserted };
}

export async function getEnrollmentAccessRecord(
  userId: string,
  classId: string,
) {
  return db
    .select({
      id: classEnrollments.id,
      status: classEnrollments.status,
      accessGrantedAt: classEnrollments.accessGrantedAt,
    })
    .from(classEnrollments)
    .where(
      and(
        eq(classEnrollments.classId, classId),
        eq(classEnrollments.userId, userId),
      ),
    )
    .get();
}

export async function canAccessClassContent(userId: string, classId: string) {
  const row = await getEnrollmentAccessRecord(userId, classId);
  return canAccessEnrollment(row);
}

export async function listActiveEnrollmentsForUser(userId: string) {
  return db
    .select({
      enrollment: classEnrollments,
      classId: classEnrollments.classId,
      className: classes.name,
      classCode: classes.code,
      classStatus: classes.status,
    })
    .from(classEnrollments)
    .innerJoin(classes, eq(classEnrollments.classId, classes.id))
    .where(eq(classEnrollments.userId, userId))
    .orderBy(desc(classEnrollments.createdAt))
    .all();
}

export async function getActiveEnrollmentForUserClass(
  userId: string,
  classId: string,
) {
  return db
    .select()
    .from(classEnrollments)
    .where(
      and(
        eq(classEnrollments.userId, userId),
        eq(classEnrollments.classId, classId),
        eq(classEnrollments.status, "active"),
      ),
    )
    .get();
}

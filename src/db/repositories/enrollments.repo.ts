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
  row: ReturnType<typeof buildEnrollmentCreateCommand>,
) {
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

export function createBackfillEnrollmentsPorts() {
  return {
    async listLegacyStudents() {
      return (await db.select().from(classStudents).all()) as any[];
    },
    async hasEnrollment(input: {
      classId: string;
      studentType: "user" | "intensive_registration";
      userId: string | null;
      intensiveRegistrationId: string | null;
    }) {
      const existing = await db
        .select({ id: classEnrollments.id })
        .from(classEnrollments)
        .where(
          and(
            eq(classEnrollments.classId, input.classId),
            input.studentType === "user"
              ? eq(classEnrollments.userId, input.userId as string)
              : eq(
                  classEnrollments.intensiveRegistrationId,
                  input.intensiveRegistrationId as string,
                ),
          ),
        )
        .get();
      return !!existing;
    },
    async insertEnrollment(row: any) {
      await db.insert(classEnrollments).values(row).run();
    },
  };
}

export async function backfillClassStudentsToEnrollments() {
  const { backfillClassEnrollments } = await import("@mandaozi/business/class-delivery");
  return backfillClassEnrollments(createBackfillEnrollmentsPorts(), {
    ids: { next: (prefix: string) => id(prefix) },
    clock: { now: () => now() },
  });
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

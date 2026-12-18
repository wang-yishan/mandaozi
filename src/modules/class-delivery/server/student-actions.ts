"use server";

import {
  buildStudentClassDeliveryView,
  studentAssessmentAttemptSchema,
  submitStudentAssessmentAttempt,
} from "@mandaozi/business/class-delivery";
import { headers } from "next/headers";
import { listAssignmentsByClass } from "@/db/repositories/assignments.repo";
import { getClassDetailForAdmin } from "@/db/repositories/classes.repo";
import {
  getActiveEnrollmentForUserClass,
  listActiveEnrollmentsForUser,
} from "@/db/repositories/enrollments.repo";
import { listMaterialsByClass } from "@/db/repositories/materials.repo";
import {
  listAssessmentResultsByEnrollment,
  listCertificatesByClass,
  listClassAssessments,
  recordAssessmentResult,
  refreshEnrollmentProgress,
} from "@/db/repositories/progress.repo";
import { listSessionsByClass } from "@/db/repositories/sessions.repo";
import { auth } from "@/features/auth/server/config";
import { requireActiveEnrollmentAccess } from "./access";

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  return session.user;
}

export async function listMyEnrollmentsAction() {
  const user = await requireUser();
  return listActiveEnrollmentsForUser(user.id);
}

export async function getMyClassDeliveryAction(classId: string) {
  const user = await requireUser();
  await requireActiveEnrollmentAccess(user.id, classId);
  const [
    cls,
    sessions,
    materials,
    assignments,
    enrollment,
    certs,
    assessments,
  ] = await Promise.all([
    getClassDetailForAdmin(classId),
    listSessionsByClass(classId),
    listMaterialsByClass(classId, { publishedOnly: true }),
    listAssignmentsByClass(classId),
    getActiveEnrollmentForUserClass(user.id, classId),
    listCertificatesByClass(classId),
    listClassAssessments(classId),
  ]);
  const [progress, assessmentResults] = enrollment
    ? await Promise.all([
        refreshEnrollmentProgress(classId, enrollment.id),
        listAssessmentResultsByEnrollment(enrollment.id),
      ])
    : [null, []];

  return buildStudentClassDeliveryView({
    classDetail: cls,
    enrollment: (enrollment ?? null) as { id: string } | null,
    progress,
    certificates: certs as Array<{ enrollmentId: string }>,
    sessions,
    materials,
    assignments: assignments as Array<{ status: string }>,
    assessments: assessments as Array<{ status: string }>,
    assessmentResults,
  });
}

export async function submitAssessmentAttemptAction(input: unknown) {
  const user = await requireUser();
  const p = studentAssessmentAttemptSchema.parse(input);
  await requireActiveEnrollmentAccess(user.id, p.classId);

  const result = await submitStudentAssessmentAttempt(
    {
      getEnrollment: (userId, classId) =>
        getActiveEnrollmentForUserClass(userId, classId) as Promise<any>,
      listAssessments: (classId) =>
        listClassAssessments(classId) as Promise<any[]>,
      recordSubmission: (submission) =>
        recordAssessmentResult(submission as any),
    },
    {
      userId: user.id,
      classId: p.classId,
      assessmentId: p.assessmentId,
      answer: p.answer,
    },
  );

  if (!result.ok) throw new Error(result.reason);
  return result.value;
}

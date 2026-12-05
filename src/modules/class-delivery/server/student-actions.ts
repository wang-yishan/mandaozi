"use server";

import { headers } from "next/headers";
import { z } from "zod";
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
  const myCert =
    (certs as any[]).find((c) => c.enrollmentId === enrollment?.id) ?? null;
  return {
    class: cls,
    enrollment,
    progress,
    certificate: myCert,
    sessions,
    materials,
    assignments: (assignments as any[]).filter((a) => a.status === "published"),
    assessments: (assessments as any[]).filter((a) => a.status === "published"),
    assessmentResults,
  };
}

export async function submitAssessmentAttemptAction(input: unknown) {
  const user = await requireUser();
  const schema = z.object({
    classId: z.string().min(1),
    assessmentId: z.string().min(1),
    answer: z.string().min(1).max(5000),
  });
  const p = schema.parse(input);
  await requireActiveEnrollmentAccess(user.id, p.classId);
  const [enrollment, assessments] = await Promise.all([
    getActiveEnrollmentForUserClass(user.id, p.classId),
    listClassAssessments(p.classId),
  ]);
  if (!enrollment) throw new Error("ACTIVE_ENROLLMENT_REQUIRED");
  const assessment = (assessments as any[]).find(
    (a) => a.id === p.assessmentId && a.classId === p.classId,
  );
  if (!assessment) throw new Error("ASSESSMENT_NOT_FOUND");
  if (assessment.status !== "published") throw new Error("ASSESSMENT_NOT_OPEN");
  // Student submission records an attempt for instructor review; admin can update score/passed later.
  return recordAssessmentResult({
    assessmentId: p.assessmentId,
    enrollmentId: enrollment.id,
    score: 0,
    passed: false,
    notes: `STUDENT_ANSWER: ${p.answer}`,
  });
}

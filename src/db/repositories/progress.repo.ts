import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assessmentResults,
  assignmentSubmissions,
  certificates,
  classAssessments,
  classAssignments,
  classAttendance,
  classCompletions,
  classEnrollments,
  classProgress,
  classSessions,
  graduationRequirements,
} from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function getGraduationRequirements(classId: string) {
  return db
    .select()
    .from(graduationRequirements)
    .where(eq(graduationRequirements.classId, classId))
    .get();
}

export async function upsertGraduationRequirements(input: {
  classId: string;
  minAttendanceRate: number;
  minAssignmentCompletion: number;
  minAssessmentScore: number;
  requireInstructorApproval: boolean;
}) {
  const ts = now();
  const existing = await getGraduationRequirements(input.classId);
  if (existing) {
    await db
      .update(graduationRequirements)
      .set({ ...input, updatedAt: ts })
      .where(eq(graduationRequirements.id, existing.id))
      .run();
    return db
      .select()
      .from(graduationRequirements)
      .where(eq(graduationRequirements.id, existing.id))
      .get();
  }
  const row = { id: id("gradreq"), ...input, createdAt: ts, updatedAt: ts };
  await db.insert(graduationRequirements).values(row).run();
  return row;
}

export async function listClassAssessments(classId: string) {
  return db
    .select()
    .from(classAssessments)
    .where(eq(classAssessments.classId, classId))
    .orderBy(desc(classAssessments.createdAt))
    .all();
}

export async function createClassAssessment(input: {
  classId: string;
  title: string;
  type?: string;
  maxScore?: number;
  weight?: number;
  status?: string;
}) {
  const ts = now();
  const row = {
    id: id("asm"),
    classId: input.classId,
    title: input.title.trim(),
    type: input.type ?? "quiz",
    maxScore: input.maxScore ?? 100,
    weight: input.weight ?? 1,
    status: input.status ?? "draft",
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(classAssessments).values(row).run();
  return row;
}

export async function recordAssessmentResult(input: {
  assessmentId: string;
  enrollmentId: string;
  score: number;
  passed: boolean;
  notes?: string | null;
}) {
  const ts = now();
  const existing = await db
    .select({ id: assessmentResults.id })
    .from(assessmentResults)
    .where(
      and(
        eq(assessmentResults.assessmentId, input.assessmentId),
        eq(assessmentResults.enrollmentId, input.enrollmentId),
      ),
    )
    .get();
  if (existing) {
    await db
      .update(assessmentResults)
      .set({
        score: input.score,
        passed: input.passed,
        takenAt: ts,
        notes: input.notes ?? null,
      })
      .where(eq(assessmentResults.id, existing.id))
      .run();
    return db
      .select()
      .from(assessmentResults)
      .where(eq(assessmentResults.id, existing.id))
      .get();
  }
  const row = {
    id: id("asr"),
    assessmentId: input.assessmentId,
    enrollmentId: input.enrollmentId,
    score: input.score,
    passed: input.passed,
    takenAt: ts,
    notes: input.notes ?? null,
    createdAt: ts,
  };
  await db.insert(assessmentResults).values(row).run();
  return row;
}

export async function listAssessmentResultsByEnrollment(enrollmentId: string) {
  return db
    .select()
    .from(assessmentResults)
    .where(eq(assessmentResults.enrollmentId, enrollmentId))
    .all();
}

async function computeEnrollmentProgress(
  classId: string,
  enrollmentId: string,
) {
  const sessions = await db
    .select({ id: classSessions.id })
    .from(classSessions)
    .where(eq(classSessions.classId, classId))
    .all();
  const sessionIds = sessions.map((s: any) => s.id);
  let attendanceRate = 100;
  if (sessionIds.length > 0) {
    const attRows = await db
      .select()
      .from(classAttendance)
      .where(eq(classAttendance.enrollmentId, enrollmentId))
      .all();
    const relevant = attRows.filter((a: any) =>
      sessionIds.includes(a.sessionId),
    );
    const present = relevant.filter(
      (a: any) =>
        a.status === "present" || a.status === "late" || a.status === "excused",
    ).length;
    attendanceRate = Math.round((present / sessionIds.length) * 100);
  }

  const assignments = await db
    .select({ id: classAssignments.id })
    .from(classAssignments)
    .where(
      and(
        eq(classAssignments.classId, classId),
        eq(classAssignments.status, "published"),
      ),
    )
    .all();
  let assignmentCompletionRate = 100;
  if (assignments.length > 0) {
    const subs = await db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.enrollmentId, enrollmentId))
      .all();
    const done = assignments.filter((a: any) =>
      subs.some((s: any) => s.assignmentId === a.id),
    ).length;
    assignmentCompletionRate = Math.round((done / assignments.length) * 100);
  }

  const assessments = await db
    .select({ id: classAssessments.id, maxScore: classAssessments.maxScore })
    .from(classAssessments)
    .where(
      and(
        eq(classAssessments.classId, classId),
        eq(classAssessments.status, "published"),
      ),
    )
    .all();
  let assessmentScore = 100;
  if (assessments.length > 0) {
    const results = await db
      .select()
      .from(assessmentResults)
      .where(eq(assessmentResults.enrollmentId, enrollmentId))
      .all();
    const scores = assessments.map((a: any) => {
      const r = results.find((x: any) => x.assessmentId === a.id);
      if (!r) return 0;
      return a.maxScore > 0
        ? Math.round((r.score / a.maxScore) * 100)
        : r.score;
    });
    assessmentScore = Math.round(
      scores.reduce((acc: number, v: number) => acc + v, 0) / scores.length,
    );
  }

  const overallProgress = Math.round(
    (attendanceRate + assignmentCompletionRate + assessmentScore) / 3,
  );
  const req = await getGraduationRequirements(classId);
  const minA = req?.minAttendanceRate ?? 80;
  const minAsg = req?.minAssignmentCompletion ?? 80;
  const minAsm = req?.minAssessmentScore ?? 70;
  const graduationEligible = isGraduationEligible({
    attendanceRate,
    assignmentCompletionRate,
    assessmentScore,
    minAttendanceRate: minA,
    minAssignmentCompletion: minAsg,
    minAssessmentScore: minAsm,
  });
  return {
    attendanceRate,
    assignmentCompletionRate,
    assessmentScore,
    overallProgress,
    graduationEligible,
  };
}

export async function refreshEnrollmentProgress(
  classId: string,
  enrollmentId: string,
) {
  const p = await computeEnrollmentProgress(classId, enrollmentId);
  const ts = now();
  const existing = await db
    .select({ id: classProgress.id })
    .from(classProgress)
    .where(eq(classProgress.enrollmentId, enrollmentId))
    .get();
  if (existing) {
    await db
      .update(classProgress)
      .set({ ...p, updatedAt: ts })
      .where(eq(classProgress.id, existing.id))
      .run();
    return db
      .select()
      .from(classProgress)
      .where(eq(classProgress.id, existing.id))
      .get();
  }
  const row = { id: id("prog"), enrollmentId, ...p, updatedAt: ts };
  await db.insert(classProgress).values(row).run();
  return row;
}

export async function listClassProgress(classId: string) {
  const enrollments = await db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.classId, classId))
    .all();
  const out = [] as any[];
  for (const e of enrollments as any[])
    out.push({
      enrollment: e,
      progress: await refreshEnrollmentProgress(classId, e.id),
    });
  return out;
}

export async function issueCertificate(input: {
  classId: string;
  enrollmentId: string;
  issuedBy: string;
}) {
  const progress = await refreshEnrollmentProgress(
    input.classId,
    input.enrollmentId,
  );
  if (!progress?.graduationEligible)
    throw new Error("NOT_ELIGIBLE_FOR_GRADUATION");
  const existing = await db
    .select()
    .from(certificates)
    .where(eq(certificates.enrollmentId, input.enrollmentId))
    .get();
  if (existing) return existing;
  const ts = now();
  const cert = {
    id: id("cert"),
    enrollmentId: input.enrollmentId,
    classId: input.classId,
    certificateNumber: `CERT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    issuedAt: ts,
    issuedBy: input.issuedBy,
    fileUrl: null,
    storageKey: null,
    status: "issued",
    createdAt: ts,
  };
  await db.insert(certificates).values(cert).run();
  await db
    .insert(classCompletions)
    .values({
      id: id("comp"),
      classId: input.classId,
      enrollmentId: input.enrollmentId,
      completedAt: ts,
      completedBy: input.issuedBy,
      status: "completed",
    })
    .onConflictDoNothing()
    .run();
  await db
    .update(classEnrollments)
    .set({ status: "completed", completedAt: ts, updatedAt: ts })
    .where(eq(classEnrollments.id, input.enrollmentId))
    .run();
  return cert;
}

export async function listCertificatesByClass(classId: string) {
  return db
    .select()
    .from(certificates)
    .where(eq(certificates.classId, classId))
    .orderBy(desc(certificates.issuedAt))
    .all();
}

export function isGraduationEligible(input: {
  attendanceRate: number;
  assignmentCompletionRate: number;
  assessmentScore: number;
  minAttendanceRate: number;
  minAssignmentCompletion: number;
  minAssessmentScore: number;
}) {
  return (
    input.attendanceRate >= input.minAttendanceRate &&
    input.assignmentCompletionRate >= input.minAssignmentCompletion &&
    input.assessmentScore >= input.minAssessmentScore
  );
}

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  assignmentSubmissions,
  classAssignments,
  classEnrollments,
} from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listAssignmentsByClass(classId: string) {
  return db
    .select()
    .from(classAssignments)
    .where(eq(classAssignments.classId, classId))
    .orderBy(desc(classAssignments.createdAt))
    .all();
}

export async function createAssignment(input: {
  classId: string;
  lessonId?: string | null;
  sessionId?: string | null;
  title: string;
  instructions?: string;
  dueAt?: string | null;
  maxScore?: number | null;
  status?: string;
  createdBy: string;
}) {
  const ts = now();
  const row = {
    id: id("asn"),
    classId: input.classId,
    lessonId: input.lessonId ?? null,
    sessionId: input.sessionId ?? null,
    title: input.title.trim(),
    instructions: input.instructions ?? "",
    dueAt: input.dueAt ? new Date(input.dueAt) : null,
    maxScore: input.maxScore ?? null,
    status: input.status ?? "draft",
    createdBy: input.createdBy,
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(classAssignments).values(row).run();
  return row;
}

export async function setAssignmentStatus(
  assignmentId: string,
  status: "draft" | "published" | "closed",
) {
  const ts = now();
  await db
    .update(classAssignments)
    .set({ status, updatedAt: ts })
    .where(eq(classAssignments.id, assignmentId))
    .run();
  return db
    .select()
    .from(classAssignments)
    .where(eq(classAssignments.id, assignmentId))
    .get();
}

export async function listSubmissionsByAssignment(assignmentId: string) {
  return db
    .select({
      id: assignmentSubmissions.id,
      assignmentId: assignmentSubmissions.assignmentId,
      enrollmentId: assignmentSubmissions.enrollmentId,
      content: assignmentSubmissions.content,
      fileUrl: assignmentSubmissions.fileUrl,
      submittedAt: assignmentSubmissions.submittedAt,
      status: assignmentSubmissions.status,
      score: assignmentSubmissions.score,
      feedback: assignmentSubmissions.feedback,
      reviewedAt: assignmentSubmissions.reviewedAt,
      studentName: classEnrollments.studentName,
    })
    .from(assignmentSubmissions)
    .innerJoin(
      classEnrollments,
      eq(assignmentSubmissions.enrollmentId, classEnrollments.id),
    )
    .where(eq(assignmentSubmissions.assignmentId, assignmentId))
    .orderBy(desc(assignmentSubmissions.submittedAt))
    .all();
}

export async function submitAssignment(input: {
  assignmentId: string;
  userId: string;
  content?: string | null;
  fileUrl?: string | null;
}) {
  const assignment = await db
    .select()
    .from(classAssignments)
    .where(eq(classAssignments.id, input.assignmentId))
    .get();
  if (!assignment) throw new Error("ASSIGNMENT_NOT_FOUND");
  if (assignment.status !== "published") throw new Error("ASSIGNMENT_NOT_OPEN");
  const enrollment = await db
    .select()
    .from(classEnrollments)
    .where(
      and(
        eq(classEnrollments.classId, assignment.classId),
        eq(classEnrollments.userId, input.userId),
        eq(classEnrollments.status, "active"),
      ),
    )
    .get();
  if (!enrollment?.accessGrantedAt)
    throw new Error("ACTIVE_ENROLLMENT_REQUIRED");
  const ts = now();
  const existing = await db
    .select({ id: assignmentSubmissions.id })
    .from(assignmentSubmissions)
    .where(
      and(
        eq(assignmentSubmissions.assignmentId, input.assignmentId),
        eq(assignmentSubmissions.enrollmentId, enrollment.id),
      ),
    )
    .get();
  const late = assignment.dueAt
    ? ts.getTime() > new Date(assignment.dueAt).getTime()
    : false;
  const status = late ? "late" : "submitted";
  if (existing) {
    await db
      .update(assignmentSubmissions)
      .set({
        content: input.content ?? null,
        fileUrl: input.fileUrl ?? null,
        submittedAt: ts,
        status,
        updatedAt: ts,
      })
      .where(eq(assignmentSubmissions.id, existing.id))
      .run();
    return db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.id, existing.id))
      .get();
  }
  const row = {
    id: id("sub"),
    assignmentId: input.assignmentId,
    enrollmentId: enrollment.id,
    content: input.content ?? null,
    fileUrl: input.fileUrl ?? null,
    storageKey: null,
    submittedAt: ts,
    status,
    score: null,
    feedback: null,
    reviewedBy: null,
    reviewedAt: null,
    createdAt: ts,
    updatedAt: ts,
  };
  await db.insert(assignmentSubmissions).values(row).run();
  return row;
}

export async function reviewSubmission(input: {
  submissionId: string;
  score?: number | null;
  feedback?: string | null;
  reviewedBy: string;
  status?: "reviewed" | "returned";
}) {
  const ts = now();
  await db
    .update(assignmentSubmissions)
    .set({
      score: input.score ?? null,
      feedback: input.feedback ?? null,
      reviewedBy: input.reviewedBy,
      reviewedAt: ts,
      status: input.status ?? "reviewed",
      updatedAt: ts,
    })
    .where(eq(assignmentSubmissions.id, input.submissionId))
    .run();
  return db
    .select()
    .from(assignmentSubmissions)
    .where(eq(assignmentSubmissions.id, input.submissionId))
    .get();
}

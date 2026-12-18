import {
  buildAssignmentRow,
  buildAssignmentStatusPatch,
  buildAssignmentSubmissionPatch,
  buildAssignmentSubmissionRow,
  buildSubmissionReviewPatch,
  canAccessClassContent,
  isAssignmentOpen,
} from "@mandaozi/business/class-delivery";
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
  const row = buildAssignmentRow({ ...input, id: id("asn"), now: ts });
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
    .set(buildAssignmentStatusPatch({ status, now: ts }))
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
  if (!canAccessClassContent(enrollment))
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
  if (existing) {
    await db
      .update(assignmentSubmissions)
      .set(
        buildAssignmentSubmissionPatch({
          content: input.content,
          fileUrl: input.fileUrl,
          submittedAt: ts,
          dueAt: assignment.dueAt,
        }),
      )
      .where(eq(assignmentSubmissions.id, existing.id))
      .run();
    return db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.id, existing.id))
      .get();
  }
  const row = buildAssignmentSubmissionRow({
    id: id("sub"),
    assignmentId: input.assignmentId,
    enrollmentId: enrollment.id,
    content: input.content,
    fileUrl: input.fileUrl,
    storageKey: null,
    submittedAt: ts,
    dueAt: assignment.dueAt,
  });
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
    .set(buildSubmissionReviewPatch({ ...input, now: ts }))
    .where(eq(assignmentSubmissions.id, input.submissionId))
    .run();
  return db
    .select()
    .from(assignmentSubmissions)
    .where(eq(assignmentSubmissions.id, input.submissionId))
    .get();
}

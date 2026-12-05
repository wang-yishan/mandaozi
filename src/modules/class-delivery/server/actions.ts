"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createAssignment,
  listAssignmentsByClass,
  listSubmissionsByAssignment,
  reviewSubmission,
  setAssignmentStatus,
  submitAssignment,
} from "@/db/repositories/assignments.repo";
import {
  createCurriculum,
  createLesson,
  createModule,
  listCurricula,
  listLessons,
  listModules,
  updateCurriculum,
} from "@/db/repositories/curriculum.repo";
import {
  activateEnrollment,
  backfillClassStudentsToEnrollments,
  createEnrollment,
  grantEnrollmentAccess,
  listEnrollmentsByClass,
  setEnrollmentStatus,
} from "@/db/repositories/enrollments.repo";
import {
  canManageClassMaterials,
  createMaterial,
  listMaterialsByClass,
  setMaterialStatus,
} from "@/db/repositories/materials.repo";
import {
  createBatch,
  createProgram,
  listBatches,
  listPrograms,
  updateBatch,
  updateProgram,
} from "@/db/repositories/programs.repo";
import {
  createClassAssessment,
  getGraduationRequirements,
  issueCertificate,
  listCertificatesByClass,
  listClassAssessments,
  listClassProgress,
  recordAssessmentResult,
  upsertGraduationRequirements,
} from "@/db/repositories/progress.repo";
import {
  createSchedule,
  createSession,
  listAttendanceBySession,
  listSchedulesByClass,
  listSessionsByClass,
  markAttendance,
} from "@/db/repositories/sessions.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

const programSchema = z.object({
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  description: z.string().trim().optional(),
  status: z.string().trim().optional(),
});
const batchSchema = z.object({
  programId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  batchNumber: z.coerce.number().int().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  capacity: z.coerce.number().int().nullable().optional(),
  status: z.string().trim().optional(),
});
const curriculumSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  status: z.string().trim().optional(),
});
const moduleSchema = z.object({
  curriculumId: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  sequence: z.coerce.number().int().optional(),
});
const lessonSchema = z.object({
  moduleId: z.string().trim().min(1),
  title: z.string().trim().min(1),
  content: z.string().trim().optional(),
  sequence: z.coerce.number().int().optional(),
  estimatedMinutes: z.coerce.number().int().nullable().optional(),
});

export async function listProgramsAction() {
  await requireAdmin();
  return listPrograms();
}
export async function createProgramAction(input: unknown) {
  const admin = await requireAdmin();
  const p = programSchema.parse(input);
  const r = await createProgram(p, admin.id);
  revalidatePath("/admin/online-class/programs");
  return r;
}
export async function updateProgramAction(id: string, input: unknown) {
  await requireAdmin();
  const p = programSchema.parse(input);
  const r = await updateProgram(id, p);
  revalidatePath("/admin/online-class/programs");
  return r;
}

export async function listBatchesAction(programId?: string) {
  await requireAdmin();
  return listBatches(programId);
}
export async function createBatchAction(input: unknown) {
  const admin = await requireAdmin();
  const p = batchSchema.parse(input);
  const r = await createBatch(p, admin.id);
  revalidatePath("/admin/online-class/batches");
  return r;
}
export async function updateBatchAction(id: string, input: unknown) {
  await requireAdmin();
  const p = batchSchema.parse(input);
  const r = await updateBatch(id, p);
  revalidatePath("/admin/online-class/batches");
  return r;
}

export async function listCurriculaAction() {
  await requireAdmin();
  return listCurricula();
}
export async function createCurriculumAction(input: unknown) {
  const admin = await requireAdmin();
  const p = curriculumSchema.parse(input);
  const r = await createCurriculum(p, admin.id);
  revalidatePath("/admin/online-class/curriculum");
  return r;
}
export async function updateCurriculumAction(id: string, input: unknown) {
  await requireAdmin();
  const p = curriculumSchema.parse(input);
  const r = await updateCurriculum(id, p);
  revalidatePath("/admin/online-class/curriculum");
  return r;
}
export async function listModulesAction(curriculumId: string) {
  await requireAdmin();
  return listModules(curriculumId);
}
export async function createModuleAction(input: unknown) {
  await requireAdmin();
  const p = moduleSchema.parse(input);
  const r = await createModule(p);
  revalidatePath("/admin/online-class/curriculum");
  return r;
}
export async function listLessonsAction(moduleId: string) {
  await requireAdmin();
  return listLessons(moduleId);
}
export async function createLessonAction(input: unknown) {
  await requireAdmin();
  const p = lessonSchema.parse(input);
  const r = await createLesson(p);
  revalidatePath("/admin/online-class/curriculum");
  return r;
}

export async function listEnrollmentsByClassAction(classId: string) {
  await requireAdmin();
  return listEnrollmentsByClass(classId);
}
export async function createEnrollmentAction(input: unknown) {
  const admin = await requireAdmin();
  const schema = z.object({
    classId: z.string().min(1),
    studentType: z.enum(["user", "intensive_registration"]),
    userId: z.string().nullable().optional(),
    intensiveRegistrationId: z.string().nullable().optional(),
    studentName: z.string().min(1),
    studentPhone: z.string().nullable().optional(),
    studentEmail: z.string().nullable().optional(),
    status: z.string().optional(),
  });
  const p = schema.parse(input);
  const r = await createEnrollment(p as any, admin.id);
  revalidatePath("/admin/online-class/classes");
  return r;
}
export async function setEnrollmentStatusAction(
  enrollmentId: string,
  status: "pending" | "active" | "completed" | "dropped" | "cancelled",
) {
  const admin = await requireAdmin();
  const r = await setEnrollmentStatus(enrollmentId, status, admin.id);
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function activateEnrollmentAction(enrollmentId: string) {
  const admin = await requireAdmin();
  const r = await activateEnrollment(enrollmentId, admin.id);
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function grantEnrollmentAccessAction(enrollmentId: string) {
  const admin = await requireAdmin();
  const r = await grantEnrollmentAccess(enrollmentId, admin.id);
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function backfillEnrollmentsAction() {
  await requireAdmin();
  const r = await backfillClassStudentsToEnrollments();
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function getStudentClassAccessAction(classId: string) {
  const { auth } = await import("@/features/auth/server/config");
  const { headers } = await import("next/headers");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  const { requireActiveEnrollmentAccess } = await import("./access");
  await requireActiveEnrollmentAccess(session.user.id, classId);
  return { ok: true };
}

const scheduleSchema = z.object({
  classId: z.string().min(1),
  title: z.string().min(1),
  dayOfWeek: z.coerce.number().int().min(0).max(6).nullable().optional(),
  startTime: z.string().nullable().optional(),
  endTime: z.string().nullable().optional(),
  timezone: z.string().optional(),
  meetingUrl: z.string().nullable().optional(),
});
const sessionSchema = z.object({
  classId: z.string().min(1),
  scheduleId: z.string().nullable().optional(),
  title: z.string().min(1),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  meetingUrl: z.string().nullable().optional(),
  status: z.string().optional(),
  notes: z.string().optional(),
});
const attendanceSchema = z.object({
  sessionId: z.string().min(1),
  enrollmentId: z.string().min(1),
  status: z.enum(["present", "late", "absent", "excused"]),
  notes: z.string().optional(),
});

export async function listSchedulesByClassAction(classId: string) {
  await requireAdmin();
  return listSchedulesByClass(classId);
}
export async function createScheduleAction(input: unknown) {
  await requireAdmin();
  const p = scheduleSchema.parse(input);
  const r = await createSchedule(p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function listSessionsByClassAction(classId: string) {
  await requireAdmin();
  return listSessionsByClass(classId);
}
export async function createSessionAction(input: unknown) {
  await requireAdmin();
  const p = sessionSchema.parse(input);
  const r = await createSession(p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function listAttendanceBySessionAction(sessionId: string) {
  await requireAdmin();
  return listAttendanceBySession(sessionId);
}
export async function markAttendanceAction(input: unknown) {
  const admin = await requireAdmin();
  const p = attendanceSchema.parse(input);
  const r = await markAttendance({ ...p, markedBy: admin.id });
  return r;
}

export async function listMaterialsByClassAction(classId: string) {
  await requireAdmin();
  return listMaterialsByClass(classId);
}

export async function uploadClassMaterialAction(formData: FormData) {
  const admin = await requireAdmin();
  const classId = String(formData.get("classId") || "");
  const title = String(formData.get("title") || "").trim();
  const lessonIdRaw = String(formData.get("lessonId") || "").trim();
  const materialType = String(formData.get("materialType") || "file").trim();
  const publish = String(formData.get("publish") || "") === "true";
  const file = formData.get("file");
  if (!classId || !title) throw new Error("INVALID_INPUT");
  const allowed = await canManageClassMaterials(admin.id, classId, admin.role);
  if (!allowed) throw new Error("FORBIDDEN");

  let fileUrl = String(formData.get("fileUrl") || "").trim();
  let storageKey: string | null = null;
  if (file instanceof File && file.size > 0) {
    const { uploadClassMaterialFile } = await import("@/lib/supabase-storage");
    const uploaded = await uploadClassMaterialFile({ classId, file });
    fileUrl = uploaded.fileUrl;
    storageKey = uploaded.storageKey;
  }
  if (!fileUrl) throw new Error("FILE_OR_URL_REQUIRED");

  const r = await createMaterial({
    classId,
    lessonId: lessonIdRaw || null,
    uploadedBy: admin.id,
    title,
    fileUrl,
    storageKey,
    materialType,
    status: publish ? "published" : "draft",
  });
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return r;
}

export async function setMaterialStatusAction(
  materialId: string,
  classId: string,
  status: "draft" | "published" | "archived",
) {
  const admin = await requireAdmin();
  const allowed = await canManageClassMaterials(admin.id, classId, admin.role);
  if (!allowed) throw new Error("FORBIDDEN");
  const r = await setMaterialStatus(materialId, status);
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return r;
}

export async function listPublishedMaterialsForStudentAction(classId: string) {
  const { auth } = await import("@/features/auth/server/config");
  const { headers } = await import("next/headers");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  const { requireActiveEnrollmentAccess } = await import("./access");
  await requireActiveEnrollmentAccess(session.user.id, classId);
  return listMaterialsByClass(classId, { publishedOnly: true });
}

const assignmentSchema = z.object({
  classId: z.string().min(1),
  lessonId: z.string().nullable().optional(),
  sessionId: z.string().nullable().optional(),
  title: z.string().min(1),
  instructions: z.string().optional(),
  dueAt: z.string().nullable().optional(),
  maxScore: z.coerce.number().int().nullable().optional(),
  status: z.enum(["draft", "published", "closed"]).optional(),
});
export async function listAssignmentsByClassAction(classId: string) {
  await requireAdmin();
  return listAssignmentsByClass(classId);
}
export async function createAssignmentAction(input: unknown) {
  const admin = await requireAdmin();
  const p = assignmentSchema.parse(input);
  const r = await createAssignment({ ...p, createdBy: admin.id });
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function setAssignmentStatusAction(
  assignmentId: string,
  classId: string,
  status: "draft" | "published" | "closed",
) {
  await requireAdmin();
  const r = await setAssignmentStatus(assignmentId, status);
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return r;
}
export async function listSubmissionsByAssignmentAction(assignmentId: string) {
  await requireAdmin();
  return listSubmissionsByAssignment(assignmentId);
}
export async function reviewSubmissionAction(input: unknown) {
  const admin = await requireAdmin();
  const schema = z.object({
    submissionId: z.string().min(1),
    score: z.coerce.number().int().nullable().optional(),
    feedback: z.string().nullable().optional(),
    status: z.enum(["reviewed", "returned"]).optional(),
    classId: z.string().min(1),
  });
  const p = schema.parse(input);
  const r = await reviewSubmission({
    submissionId: p.submissionId,
    score: p.score,
    feedback: p.feedback,
    reviewedBy: admin.id,
    status: p.status,
  });
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function submitAssignmentAction(input: unknown) {
  const { auth } = await import("@/features/auth/server/config");
  const { headers } = await import("next/headers");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  const schema = z.object({
    assignmentId: z.string().min(1),
    content: z.string().nullable().optional(),
    fileUrl: z.string().nullable().optional(),
  });
  const p = schema.parse(input);
  return submitAssignment({ ...p, userId: session.user.id });
}

export async function getGraduationRequirementsAction(classId: string) {
  await requireAdmin();
  return getGraduationRequirements(classId);
}
export async function upsertGraduationRequirementsAction(input: unknown) {
  await requireAdmin();
  const schema = z.object({
    classId: z.string().min(1),
    minAttendanceRate: z.coerce.number().int().min(0).max(100),
    minAssignmentCompletion: z.coerce.number().int().min(0).max(100),
    minAssessmentScore: z.coerce.number().int().min(0).max(100),
    requireInstructorApproval: z.coerce.boolean(),
  });
  const p = schema.parse(input);
  const r = await upsertGraduationRequirements(p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function listClassAssessmentsAction(classId: string) {
  await requireAdmin();
  return listClassAssessments(classId);
}
export async function createClassAssessmentAction(input: unknown) {
  await requireAdmin();
  const schema = z.object({
    classId: z.string().min(1),
    title: z.string().min(1),
    type: z.string().optional(),
    maxScore: z.coerce.number().int().optional(),
    weight: z.coerce.number().int().optional(),
    status: z.string().optional(),
  });
  const p = schema.parse(input);
  const r = await createClassAssessment(p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function recordAssessmentResultAction(input: unknown) {
  await requireAdmin();
  const schema = z.object({
    assessmentId: z.string().min(1),
    enrollmentId: z.string().min(1),
    score: z.coerce.number().int(),
    passed: z.coerce.boolean(),
    notes: z.string().nullable().optional(),
    classId: z.string().min(1),
  });
  const p = schema.parse(input);
  const r = await recordAssessmentResult(p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function listClassProgressAction(classId: string) {
  await requireAdmin();
  return listClassProgress(classId);
}
export async function issueCertificateAction(
  classId: string,
  enrollmentId: string,
) {
  const admin = await requireAdmin();
  const r = await issueCertificate({
    classId,
    enrollmentId,
    issuedBy: admin.id,
  });
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return r;
}
export async function listCertificatesByClassAction(classId: string) {
  await requireAdmin();
  return listCertificatesByClass(classId);
}

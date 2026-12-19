"use server";

import {
  activateEnrollment as activateEnrollmentUseCase,
  assessmentResultRecordSchema,
  assignmentCreateSchema,
  assignmentStatusSchema,
  assignmentSubmissionSchema,
  attendanceMarkSchema,
  batchSchema as batchContractSchema,
  buildAssessmentResultCommand,
  buildAssignmentCreateCommand,
  buildAssignmentSubmissionCommand,
  buildAttendanceMarkCommand,
  buildBatchCommand,
  buildClassAssessmentCommand,
  buildCurriculumCommand,
  buildProgramCommand,
  buildSubmissionReviewCommand,
  changeEnrollmentStatus,
  classAssessmentCreateSchema,
  classScheduleCreateSchema,
  classSessionCreateSchema,
  certificateIssueSchema,
  createMaterialFromUpload,
  curriculumSchema as curriculumContractSchema,
  enrollmentCreateSchema,
  enrollmentStatusSchema,
  graduationRequirementsSchema,
  grantEnrollmentAccess as grantEnrollmentAccessUseCase,
  materialStatusSchema,
  recordClassAssessmentResult,
  markClassAttendance,
  issueCertificateForEnrollment as issueCertificateForEnrollmentUseCase,
  backfillClassEnrollments,
  deleteCurriculumRecord,
  createCurriculumRecord,
  updateCurriculumRecord,
  createBatchRecord,
  updateBatchRecord,
  createProgramRecord,
  updateProgramRecord,
  setClassMaterialStatus,
  submitClassAssignment,
  createClassEnrollment,
  setClassAssignmentStatus,
  reviewAssignmentSubmission,
  createClassSchedule,
  createClassSession,
  upsertClassGraduationRequirements,
  createClassAssignment,
  createClassAssessmentRecord,
  programSchema as programContractSchema,
  submissionReviewSchema,
} from "@mandaozi/business/class-delivery";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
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
  deleteCurriculum,
  getCurriculumById,
  listCurricula,
  updateCurriculum,
} from "@/db/repositories/curriculum.repo";
import {
  applyEnrollmentStatusPatch,
  createBackfillEnrollmentsPorts,
  createEnrollment,
  listEnrollmentsByClass,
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
  createCertificateIssuancePorts,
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
import { auth } from "@/features/auth/server/config";
import { requireActiveEnrollmentAccess } from "./access";

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

const programSchema = programContractSchema;
const batchSchema = batchContractSchema;
const curriculumSchema = curriculumContractSchema;

export async function listProgramsAction() {
  await requireAdmin();
  return listPrograms();
}
export async function createProgramAction(input: unknown) {
  const admin = await requireAdmin();
  const p = programSchema.parse(input);
  const r = await createProgramRecord(
    { createProgram },
    { ...p, adminId: admin.id },
  );
  revalidatePath("/admin/online-class/programs");
  return r;
}
export async function updateProgramAction(id: string, input: unknown) {
  await requireAdmin();
  const p = programSchema.parse(input);
  const r = await updateProgramRecord(
    { updateProgram },
    { id, data: p },
  );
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
  const r = await createBatchRecord({ createBatch }, { ...p, adminId: admin.id });
  revalidatePath("/admin/online-class/batches");
  return r;
}
export async function updateBatchAction(id: string, input: unknown) {
  await requireAdmin();
  const p = batchSchema.parse(input);
  const r = await updateBatchRecord({ updateBatch }, { id, data: p });
  revalidatePath("/admin/online-class/batches");
  return r;
}

export async function listCurriculaAction() {
  await requireAdmin();
  return listCurricula();
}
export async function getCurriculumByIdAction(id: string) {
  await requireAdmin();
  return getCurriculumById(id);
}
export async function createCurriculumAction(input: unknown) {
  const admin = await requireAdmin();
  const p = curriculumSchema.parse(input);
  const r = await createCurriculumRecord({ createCurriculum }, { ...p, adminId: admin.id });
  revalidatePath("/admin/online-class/curriculum");
  return r;
}
export async function updateCurriculumAction(id: string, input: unknown) {
  await requireAdmin();
  const p = curriculumSchema.parse(input);
  const r = await updateCurriculumRecord({ updateCurriculum }, { id, data: p });
  revalidatePath("/admin/online-class/curriculum");
  return r;
}
export async function deleteCurriculumAction(id: string) {
  await requireAdmin();
  await deleteCurriculumRecord({ deleteCurriculum }, { id });
  revalidatePath("/admin/online-class/curriculum");
  return { ok: true as const };
}

export async function listEnrollmentsByClassAction(classId: string) {
  await requireAdmin();
  return listEnrollmentsByClass(classId);
}
export async function createEnrollmentAction(input: unknown) {
  const admin = await requireAdmin();
  const p = enrollmentCreateSchema.parse(input);
  const r = await createClassEnrollment(
    {
      ids: { next: (prefix: string) => `${prefix}_${crypto.randomUUID()}` },
      clock: { now: () => new Date() },
      createEnrollment,
    },
    { ...p, adminId: admin.id },
  );
  revalidatePath("/admin/online-class/classes");
  return r;
}
export async function setEnrollmentStatusAction(
  enrollmentId: string,
  status: "pending" | "active" | "completed" | "dropped" | "cancelled",
) {
  const admin = await requireAdmin();
  const r = await changeEnrollmentStatus(
    { applyStatusPatch: applyEnrollmentStatusPatch },
    {
      enrollmentId,
      status: enrollmentStatusSchema.parse(status),
      adminId: admin.id,
    },
  );
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function activateEnrollmentAction(enrollmentId: string) {
  const admin = await requireAdmin();
  const r = await activateEnrollmentUseCase(
    { applyStatusPatch: applyEnrollmentStatusPatch },
    { enrollmentId, adminId: admin.id },
  );
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function grantEnrollmentAccessAction(enrollmentId: string) {
  const admin = await requireAdmin();
  const r = await grantEnrollmentAccessUseCase(
    { applyStatusPatch: applyEnrollmentStatusPatch },
    { enrollmentId, adminId: admin.id },
  );
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function backfillEnrollmentsAction() {
  await requireAdmin();
  const r = await backfillClassEnrollments(createBackfillEnrollmentsPorts(), {
    ids: { next: (prefix: string) => `${prefix}_${crypto.randomUUID()}` },
    clock: { now: () => new Date() },
  });
  revalidatePath("/admin/online-class/classes");
  return r;
}

export async function getStudentClassAccessAction(classId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  await requireActiveEnrollmentAccess(session.user.id, classId);
  return { ok: true };
}

const scheduleSchema = classScheduleCreateSchema;
const sessionSchema = classSessionCreateSchema;
const attendanceSchema = attendanceMarkSchema;

export async function listSchedulesByClassAction(classId: string) {
  await requireAdmin();
  return listSchedulesByClass(classId);
}
export async function createScheduleAction(input: unknown) {
  await requireAdmin();
  const p = scheduleSchema.parse(input);
  const r = await createClassSchedule({ createSchedule }, p);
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
  const r = await createClassSession({ createSession }, p);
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
  const r = await markClassAttendance(
    { markAttendance },
    { ...p, markedBy: admin.id },
  );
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

  const result = await createMaterialFromUpload(
    {
      canManage: (userId, targetClassId, role) =>
        canManageClassMaterials(userId, targetClassId, role),
      upload: async ({ classId: targetClassId, file: uploadFile }) => {
        const { uploadClassMaterialFile } = await import(
          "@/lib/supabase-storage"
        );
        return uploadClassMaterialFile({
          classId: targetClassId,
          file: uploadFile as File,
        });
      },
      createMaterial: (input) => createMaterial(input),
    },
    {
      userId: admin.id,
      role: admin.role,
      classId,
      title,
      lessonId: lessonIdRaw || null,
      materialType,
      publish,
      fileUrl: String(formData.get("fileUrl") || "").trim(),
      file: file instanceof File && file.size > 0 ? file : null,
      hasFile: file instanceof File && file.size > 0,
    },
  );

  if (!result.ok) throw new Error(result.reason);
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return result.value;
}

export async function setMaterialStatusAction(
  materialId: string,
  classId: string,
  status: "draft" | "published" | "archived",
) {
  const admin = await requireAdmin();
  const allowed = await canManageClassMaterials(admin.id, classId, admin.role);
  if (!allowed) throw new Error("FORBIDDEN");
  const r = await setClassMaterialStatus(
    { setMaterialStatus },
    { materialId, status: materialStatusSchema.parse(status) },
  );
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

const assignmentSchema = assignmentCreateSchema;
export async function listAssignmentsByClassAction(classId: string) {
  await requireAdmin();
  return listAssignmentsByClass(classId);
}
export async function createAssignmentAction(input: unknown) {
  const admin = await requireAdmin();
  const p = assignmentSchema.parse(input);
  const r = await createClassAssignment(
    { createAssignment },
    { ...p, createdBy: admin.id },
  );
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function setAssignmentStatusAction(
  assignmentId: string,
  classId: string,
  status: "draft" | "published" | "closed",
) {
  await requireAdmin();
  const r = await setClassAssignmentStatus(
    { setAssignmentStatus },
    { assignmentId, status: assignmentStatusSchema.parse(status) },
  );
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return r;
}
export async function listSubmissionsByAssignmentAction(assignmentId: string) {
  await requireAdmin();
  return listSubmissionsByAssignment(assignmentId);
}
export async function reviewSubmissionAction(input: unknown) {
  const admin = await requireAdmin();
  const p = submissionReviewSchema.parse(input);
  const r = await reviewAssignmentSubmission(
    { reviewSubmission },
    { ...p, reviewedBy: admin.id },
  );
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function submitAssignmentAction(input: unknown) {
  const { auth } = await import("@/features/auth/server/config");
  const { headers } = await import("next/headers");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  const p = assignmentSubmissionSchema.parse(input);
  return submitClassAssignment(
    { submitAssignment },
    { ...p, userId: session.user.id },
  );
}

export async function getGraduationRequirementsAction(classId: string) {
  await requireAdmin();
  return getGraduationRequirements(classId);
}
export async function upsertGraduationRequirementsAction(input: unknown) {
  await requireAdmin();
  const p = graduationRequirementsSchema.parse(input);
  const r = await upsertClassGraduationRequirements(
    { upsertGraduationRequirements },
    p,
  );
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function listClassAssessmentsAction(classId: string) {
  await requireAdmin();
  return listClassAssessments(classId);
}
export async function createClassAssessmentAction(input: unknown) {
  await requireAdmin();
  const p = classAssessmentCreateSchema.parse(input);
  const r = await createClassAssessmentRecord({ createClassAssessment }, p);
  revalidatePath(`/admin/online-class/classes/${p.classId}`);
  return r;
}
export async function recordAssessmentResultAction(input: unknown) {
  await requireAdmin();
  const p = assessmentResultRecordSchema.parse(input);
  const r = await recordClassAssessmentResult({ recordAssessmentResult }, p);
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
  const p = certificateIssueSchema.parse({ classId, enrollmentId });
  const result = await issueCertificateForEnrollmentUseCase(
    createCertificateIssuancePorts(),
    { ...p, issuedBy: admin.id },
  );
  if (!result.ok) throw new Error(result.reason);
  revalidatePath(`/admin/online-class/classes/${classId}`);
  return result.certificate;
}
export async function listCertificatesByClassAction(classId: string) {
  await requireAdmin();
  return listCertificatesByClass(classId);
}

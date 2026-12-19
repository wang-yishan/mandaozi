"use server";

import { revalidatePath } from "next/cache";
import {
  archiveClassForAdmin,
  assignIntensiveRegistrationToClass,
  createClassForAdmin,
  getClassDetailForAdmin,
  getClassPolicyRecord,
  getClassPreviewDetail,
  isClassCodeTaken,
  listAssignableAdmins,
  listAssignableStudents,
  listClassesForAdmin,
  updateClassForAdmin,
} from "@/db/repositories/classes.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";
import {
  prepareArchiveClass,
  prepareCreateClass,
  prepareUpdateClass,
  type ClassLevel,
  type ClassStatus,
} from "@mandaozi/business/classes";
import { classFormSchema } from "@mandaozi/shared/schemas/class";

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

function revalidateClasses() {
  revalidatePath("/admin/online-class");
  revalidatePath("/admin/online-class/classes");
}

const classReaderPort = {
  getById: getClassPolicyRecord,
  isCodeTaken: isClassCodeTaken,
};

export async function listClassesAdminAction(filters?: {
  search?: string;
  status?: ClassStatus | "all";
  level?: ClassLevel | "all";
}) {
  await requireAdmin();
  return await listClassesForAdmin(filters);
}

export async function getClassDetailAdminAction(classId: string) {
  await requireAdmin();
  return await getClassDetailForAdmin(classId);
}

export async function getClassPreviewAction(classId: string) {
  await requireAdmin();
  return await getClassPreviewDetail(classId);
}

export async function createClassAdminAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = classFormSchema.parse(input);
  const prepared = await prepareCreateClass(classReaderPort, { command: parsed });
  const result = await createClassForAdmin(prepared.command, admin.id);
  revalidateClasses();
  return result;
}

export async function updateClassAdminAction(classId: string, input: unknown) {
  const admin = await requireAdmin();
  const parsed = classFormSchema.parse(input);
  const prepared = await prepareUpdateClass(classReaderPort, {
    classId,
    command: parsed,
  });
  const result = await updateClassForAdmin(classId, prepared.command, admin.id);
  revalidateClasses();
  return result;
}

export async function archiveClassAdminAction(classId: string) {
  const admin = await requireAdmin();
  await prepareArchiveClass(classReaderPort, { classId });
  const result = await archiveClassForAdmin(classId, admin.id);
  revalidateClasses();
  return result;
}

export async function listAssignableClassOptionsAction() {
  await requireAdmin();
  const [admins, students] = await Promise.all([
    listAssignableAdmins(),
    listAssignableStudents(),
  ]);
  return { admins, students };
}

export async function assignIntensiveToClassAction(input: {
  intensiveRegistrationId: string;
  classId: string;
}) {
  const admin = await requireAdmin();
  const intensiveRegistrationId = String(input?.intensiveRegistrationId ?? "").trim();
  const classId = String(input?.classId ?? "").trim();
  if (!intensiveRegistrationId || !classId) {
    throw new Error("Registration and class are required");
  }

  const result = await assignIntensiveRegistrationToClass({
    intensiveRegistrationId,
    classId,
    adminId: admin.id,
  });

  revalidateClasses();
  revalidatePath("/admin");
  return result;
}

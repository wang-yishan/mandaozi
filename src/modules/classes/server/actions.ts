"use server";

import { revalidatePath } from "next/cache";
import {
  archiveClassForAdmin,
  assignIntensiveRegistrationToClass,
  createClassForAdmin,
  getClassDetailForAdmin,
  getClassPreviewDetail,
  listAssignableAdmins,
  listAssignableStudents,
  listClassesForAdmin,
  updateClassForAdmin,
} from "@/db/repositories/classes.repo";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";
import { classFormSchema } from "../schemas/class.schema";
import type { ClassLevel, ClassStatus } from "../types";

async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

function revalidateClasses() {
  revalidatePath("/admin/online-class");
  revalidatePath("/admin/online-class/classes");
}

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
  const result = await createClassForAdmin(parsed, admin.id);
  revalidateClasses();
  return result;
}

export async function updateClassAdminAction(classId: string, input: unknown) {
  const admin = await requireAdmin();
  const parsed = classFormSchema.parse(input);
  const result = await updateClassForAdmin(classId, parsed, admin.id);
  revalidateClasses();
  return result;
}

export async function archiveClassAdminAction(classId: string) {
  const admin = await requireAdmin();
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

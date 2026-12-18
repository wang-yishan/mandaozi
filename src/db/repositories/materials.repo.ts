import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { classInstructors, classMaterials } from "@/db/schema";
import { buildMaterialRow, buildMaterialStatusPatch } from "@mandaozi/business/class-delivery";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listMaterialsByClass(
  classId: string,
  opts?: { publishedOnly?: boolean },
) {
  const conds = [eq(classMaterials.classId, classId)];
  if (opts?.publishedOnly) conds.push(eq(classMaterials.status, "published"));
  return db
    .select()
    .from(classMaterials)
    .where(and(...conds))
    .orderBy(desc(classMaterials.createdAt))
    .all();
}

export async function createMaterial(input: {
  classId: string;
  lessonId?: string | null;
  uploadedBy: string;
  title: string;
  fileUrl: string;
  storageKey?: string | null;
  materialType?: string;
  status?: "draft" | "published" | "archived";
}) {
  const ts = now();
  const row = buildMaterialRow({ ...input, id: id("mat"), now: ts });
  await db.insert(classMaterials).values(row).run();
  return row;
}

export async function setMaterialStatus(
  materialId: string,
  status: "draft" | "published" | "archived",
) {
  const ts = now();
  await db
    .update(classMaterials)
    .set(buildMaterialStatusPatch({ status, now: ts }))
    .where(eq(classMaterials.id, materialId))
    .run();
  return db
    .select()
    .from(classMaterials)
    .where(eq(classMaterials.id, materialId))
    .get();
}

export async function canManageClassMaterials(
  userId: string,
  classId: string,
  userRole?: string | null,
) {
  if (userRole === "admin" || userRole === "owner") return true;
  const row = await db
    .select({ id: classInstructors.id })
    .from(classInstructors)
    .where(
      and(
        eq(classInstructors.classId, classId),
        eq(classInstructors.adminUserId, userId),
      ),
    )
    .get();
  return !!row;
}

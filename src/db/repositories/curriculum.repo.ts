import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { curricula } from "@/db/schema/curriculum";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listCurricula() {
  return db.select().from(curricula).orderBy(desc(curricula.createdAt)).all();
}

export async function getCurriculumById(curriculumId: string) {
  return db
    .select()
    .from(curricula)
    .where(eq(curricula.id, curriculumId))
    .get();
}

export async function createCurriculum(
  input: {
    name: string;
    description?: string;
    content?: string;
    contentFormat?: string;
    status?: string;
  },
  adminId: string,
) {
  const row = {
    id: id("cur"),
    name: input.name.trim(),
    description: input.description ?? "",
    content: input.content ?? "",
    contentFormat: input.contentFormat ?? "md",
    status: input.status ?? "draft",
    createdBy: adminId,
    createdAt: now(),
    updatedAt: now(),
  };
  await db.insert(curricula).values(row).run();
  return row;
}

export async function updateCurriculum(
  curriculumId: string,
  input: {
    name: string;
    description?: string;
    content?: string;
    contentFormat?: string;
    status?: string;
  },
) {
  await db
    .update(curricula)
    .set({
      name: input.name.trim(),
      description: input.description ?? "",
      content: input.content ?? "",
      contentFormat: input.contentFormat ?? "md",
      status: input.status ?? "draft",
      updatedAt: now(),
    })
    .where(eq(curricula.id, curriculumId))
    .run();
  return getCurriculumById(curriculumId);
}

export async function deleteCurriculum(curriculumId: string) {
  await db.delete(curricula).where(eq(curricula.id, curriculumId)).run();
}

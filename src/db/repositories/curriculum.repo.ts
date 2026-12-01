import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { curricula, learningModules, lessons } from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listCurricula() {
  return db.select().from(curricula).orderBy(desc(curricula.createdAt)).all();
}

export async function createCurriculum(
  input: { name: string; description?: string; status?: string },
  adminId: string,
) {
  const row = {
    id: id("cur"),
    name: input.name.trim(),
    description: input.description ?? "",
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
  input: { name: string; description?: string; status?: string },
) {
  await db
    .update(curricula)
    .set({
      name: input.name.trim(),
      description: input.description ?? "",
      status: input.status ?? "draft",
      updatedAt: now(),
    })
    .where(eq(curricula.id, curriculumId))
    .run();
  return db
    .select()
    .from(curricula)
    .where(eq(curricula.id, curriculumId))
    .get();
}

export async function listModules(curriculumId: string) {
  return db
    .select()
    .from(learningModules)
    .where(eq(learningModules.curriculumId, curriculumId))
    .orderBy(asc(learningModules.sequence), asc(learningModules.createdAt))
    .all();
}

export async function createModule(input: {
  curriculumId: string;
  title: string;
  description?: string;
  sequence?: number;
}) {
  const row = {
    id: id("mod"),
    curriculumId: input.curriculumId,
    title: input.title.trim(),
    description: input.description ?? "",
    sequence: input.sequence ?? 0,
    createdAt: now(),
    updatedAt: now(),
  };
  await db.insert(learningModules).values(row).run();
  return row;
}

export async function listLessons(moduleId: string) {
  return db
    .select()
    .from(lessons)
    .where(eq(lessons.moduleId, moduleId))
    .orderBy(asc(lessons.sequence), asc(lessons.createdAt))
    .all();
}

export async function createLesson(input: {
  moduleId: string;
  title: string;
  content?: string;
  sequence?: number;
  estimatedMinutes?: number | null;
}) {
  const row = {
    id: id("les"),
    moduleId: input.moduleId,
    title: input.title.trim(),
    content: input.content ?? "",
    sequence: input.sequence ?? 0,
    estimatedMinutes: input.estimatedMinutes ?? null,
    createdAt: now(),
    updatedAt: now(),
  };
  await db.insert(lessons).values(row).run();
  return row;
}

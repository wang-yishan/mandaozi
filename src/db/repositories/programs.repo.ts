import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { batches, intensivePrograms } from "@/db/schema";

function now() {
  return new Date();
}
function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function listPrograms() {
  return db
    .select()
    .from(intensivePrograms)
    .orderBy(desc(intensivePrograms.createdAt))
    .all();
}

export async function createProgram(
  input: { name: string; code: string; description?: string; status?: string },
  adminId: string,
) {
  const row = {
    id: id("prog"),
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    description: input.description ?? "",
    status: input.status ?? "draft",
    createdBy: adminId,
    createdAt: now(),
    updatedAt: now(),
  };
  await db.insert(intensivePrograms).values(row).run();
  return row;
}

export async function updateProgram(
  programId: string,
  input: { name: string; code: string; description?: string; status?: string },
) {
  await db
    .update(intensivePrograms)
    .set({
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      description: input.description ?? "",
      status: input.status ?? "draft",
      updatedAt: now(),
    })
    .where(eq(intensivePrograms.id, programId))
    .run();
  return db
    .select()
    .from(intensivePrograms)
    .where(eq(intensivePrograms.id, programId))
    .get();
}

export async function listBatches(programId?: string) {
  const q = db.select().from(batches);
  const rows = programId
    ? await q
        .where(eq(batches.programId, programId))
        .orderBy(desc(batches.createdAt))
        .all()
    : await q.orderBy(desc(batches.createdAt)).all();
  return rows;
}

export async function createBatch(
  input: {
    programId: string;
    name: string;
    code: string;
    batchNumber?: number | null;
    startDate?: string | null;
    endDate?: string | null;
    capacity?: number | null;
    status?: string;
  },
  adminId: string,
) {
  const row = {
    id: id("batch"),
    programId: input.programId,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    batchNumber: input.batchNumber ?? null,
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    capacity: input.capacity ?? null,
    status: input.status ?? "draft",
    createdBy: adminId,
    createdAt: now(),
    updatedAt: now(),
  };
  await db.insert(batches).values(row).run();
  return row;
}

export async function updateBatch(
  batchId: string,
  input: {
    programId: string;
    name: string;
    code: string;
    batchNumber?: number | null;
    startDate?: string | null;
    endDate?: string | null;
    capacity?: number | null;
    status?: string;
  },
) {
  await db
    .update(batches)
    .set({
      programId: input.programId,
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      batchNumber: input.batchNumber ?? null,
      startDate: input.startDate ? new Date(input.startDate) : null,
      endDate: input.endDate ? new Date(input.endDate) : null,
      capacity: input.capacity ?? null,
      status: input.status ?? "draft",
      updatedAt: now(),
    })
    .where(eq(batches.id, batchId))
    .run();
  return db.select().from(batches).where(eq(batches.id, batchId)).get();
}

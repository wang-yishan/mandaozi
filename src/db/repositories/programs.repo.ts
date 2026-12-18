import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { batches, intensivePrograms } from "@/db/schema";
import { buildBatchPatch, buildBatchRow, buildProgramPatch, buildProgramRow } from "@mandaozi/business/class-delivery";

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
  const row = buildProgramRow({ ...input, id: id("prog"), adminId, now: now() });
  await db.insert(intensivePrograms).values(row).run();
  return row;
}

export async function updateProgram(
  programId: string,
  input: { name: string; code: string; description?: string; status?: string },
) {
  await db
    .update(intensivePrograms)
    .set(buildProgramPatch({ ...input, now: now() }))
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
  const row = buildBatchRow({ ...input, id: id("batch"), adminId, now: now() });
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
    .set(buildBatchPatch({ ...input, now: now() }))
    .where(eq(batches.id, batchId))
    .run();
  return db.select().from(batches).where(eq(batches.id, batchId)).get();
}

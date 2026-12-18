import type { BatchInput, CurriculumInput, ProgramInput } from "./schema";

export function buildProgramCommand(input: ProgramInput) {
  return { ...input };
}

export function buildBatchCommand(input: BatchInput) {
  return { ...input };
}

export function buildCurriculumCommand(input: CurriculumInput) {
  return { ...input };
}

export function buildProgramRow(
  input: ProgramInput & { id: string; adminId: string; now: Date },
) {
  return {
    id: input.id,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    description: input.description ?? "",
    status: input.status ?? "draft",
    createdBy: input.adminId,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildProgramPatch(input: ProgramInput & { now: Date }) {
  return {
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    description: input.description ?? "",
    status: input.status ?? "draft",
    updatedAt: input.now,
  };
}

export function buildBatchRow(
  input: BatchInput & { id: string; adminId: string; now: Date },
) {
  return {
    id: input.id,
    programId: input.programId,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    batchNumber: input.batchNumber ?? null,
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    capacity: input.capacity ?? null,
    status: input.status ?? "draft",
    createdBy: input.adminId,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildBatchPatch(input: BatchInput & { now: Date }) {
  return {
    programId: input.programId,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    batchNumber: input.batchNumber ?? null,
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    capacity: input.capacity ?? null,
    status: input.status ?? "draft",
    updatedAt: input.now,
  };
}

export function buildCurriculumRow(
  input: Omit<CurriculumInput, "contentFormat"> & {
    contentFormat?: string;
    id: string;
    adminId: string;
    now: Date;
  },
) {
  return {
    id: input.id,
    name: input.name.trim(),
    description: input.description ?? "",
    content: input.content ?? "",
    contentFormat: input.contentFormat ?? "md",
    status: input.status ?? "draft",
    createdBy: input.adminId,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildCurriculumPatch(
  input: Omit<CurriculumInput, "contentFormat"> & {
    contentFormat?: string;
    now: Date;
  },
) {
  return {
    name: input.name.trim(),
    description: input.description ?? "",
    content: input.content ?? "",
    contentFormat: input.contentFormat ?? "md",
    status: input.status ?? "draft",
    updatedAt: input.now,
  };
}

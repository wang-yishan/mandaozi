import { materialStatusFromPublishFlag } from "./policies";

export interface MaterialCreateCommand {
  classId: string;
  lessonId: string | null;
  uploadedBy: string;
  title: string;
  fileUrl: string;
  storageKey: string | null;
  materialType: string;
  status: "draft" | "published";
}

export function buildMaterialCreateCommand(input: {
  classId: string;
  lessonId?: string | null;
  uploadedBy: string;
  title: string;
  fileUrl: string;
  storageKey?: string | null;
  materialType: string;
  publish: boolean;
}): MaterialCreateCommand {
  return {
    classId: input.classId,
    lessonId: input.lessonId ?? null,
    uploadedBy: input.uploadedBy,
    title: input.title,
    fileUrl: input.fileUrl,
    storageKey: input.storageKey ?? null,
    materialType: input.materialType,
    status: materialStatusFromPublishFlag(input.publish),
  };
}

export interface MaterialRowInput {
  classId: string;
  lessonId?: string | null;
  uploadedBy: string;
  title: string;
  fileUrl: string;
  storageKey?: string | null;
  materialType?: string;
  status?: "draft" | "published" | "archived";
}

export function buildMaterialRow(
  input: MaterialRowInput & { id: string; now: Date },
) {
  const status = input.status ?? "draft";
  return {
    id: input.id,
    classId: input.classId,
    lessonId: input.lessonId ?? null,
    uploadedBy: input.uploadedBy,
    title: input.title.trim(),
    fileUrl: input.fileUrl,
    storageKey: input.storageKey ?? null,
    materialType: input.materialType ?? "file",
    status,
    publishedAt: status === "published" ? input.now : null,
    createdAt: input.now,
    updatedAt: input.now,
  };
}

export function buildMaterialStatusPatch(input: {
  status: "draft" | "published" | "archived";
  now: Date;
}) {
  return {
    status: input.status,
    publishedAt: input.status === "published" ? input.now : null,
    updatedAt: input.now,
  };
}

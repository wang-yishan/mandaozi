import { buildMaterialCreateCommand } from "../domain/materials";

export interface MaterialPermissionPort {
  canManage(userId: string, classId: string, role: string): Promise<boolean>;
}

export interface MaterialUploadPort {
  upload(input: { classId: string; file: unknown }): Promise<{
    fileUrl: string;
    storageKey: string | null;
  }>;
}

export interface MaterialCreatePort {
  createMaterial(input: {
    classId: string;
    lessonId: string | null;
    uploadedBy: string;
    title: string;
    fileUrl: string;
    storageKey: string | null;
    materialType: string;
    status: "draft" | "published";
  }): Promise<unknown>;
}

export type CreateMaterialResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: "FORBIDDEN" | "FILE_OR_URL_REQUIRED" };

export async function createMaterialFromUpload(
  ports: MaterialPermissionPort & MaterialUploadPort & MaterialCreatePort,
  input: {
    userId: string;
    role: string;
    classId: string;
    title: string;
    lessonId?: string | null;
    materialType: string;
    publish: boolean;
    fileUrl?: string;
    file?: unknown;
    hasFile: boolean;
  },
): Promise<CreateMaterialResult> {
  const allowed = await ports.canManage(
    input.userId,
    input.classId,
    input.role,
  );
  if (!allowed) return { ok: false, reason: "FORBIDDEN" };

  let fileUrl = (input.fileUrl ?? "").trim();
  let storageKey: string | null = null;
  if (input.hasFile && input.file) {
    const uploaded = await ports.upload({
      classId: input.classId,
      file: input.file,
    });
    fileUrl = uploaded.fileUrl;
    storageKey = uploaded.storageKey;
  }
  if (!fileUrl) return { ok: false, reason: "FILE_OR_URL_REQUIRED" };

  const value = await ports.createMaterial(
    buildMaterialCreateCommand({
      classId: input.classId,
      lessonId: input.lessonId ?? null,
      uploadedBy: input.userId,
      title: input.title,
      fileUrl,
      storageKey,
      materialType: input.materialType,
      publish: input.publish,
    }),
  );
  return { ok: true, value };
}

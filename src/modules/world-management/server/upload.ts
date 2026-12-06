"use server";

import { getCurrentAdmin } from "@/features/auth/server/admin/session";

const UPLOADS_DISABLED_MESSAGE =
  "File uploads are disabled in this deployment. Configure external storage to enable uploads.";

export async function uploadWorldAssetAction(
  _formData: FormData,
): Promise<{ url: string; path: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  throw new Error(UPLOADS_DISABLED_MESSAGE);
}

export async function listWorldAssetsAction(_folder = "world-assets") {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return {
    configured: false as const,
    items: [] as { name: string; path: string; url: string }[],
    message: UPLOADS_DISABLED_MESSAGE,
  };
}

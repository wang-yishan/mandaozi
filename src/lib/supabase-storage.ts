import { createClient } from "@supabase/supabase-js";

function getEnv(name: string) {
  return process.env[name];
}

export function getSupabaseAdminClient() {
  const url = getEnv("SUPABASE_URL") || getEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    throw new Error("SUPABASE_STORAGE_NOT_CONFIGURED");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function uploadClassMaterialFile(params: {
  classId: string;
  file: File;
}) {
  const bucket = getEnv("SUPABASE_STORAGE_BUCKET") || "class-materials";
  const supabase = getSupabaseAdminClient();
  const ext = params.file.name.includes(".")
    ? params.file.name.split(".").pop()
    : "bin";
  const key = `classes/${params.classId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const bytes = Buffer.from(await params.file.arrayBuffer());
  const { error } = await supabase.storage.from(bucket).upload(key, bytes, {
    contentType: params.file.type || "application/octet-stream",
    upsert: false,
  });
  if (error) throw new Error(`SUPABASE_UPLOAD_FAILED: ${error.message}`);
  const { data } = supabase.storage.from(bucket).getPublicUrl(key);
  return { storageKey: key, fileUrl: data.publicUrl, bucket };
}

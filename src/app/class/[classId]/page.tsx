import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClassPreviewDetail } from "@/db/repositories/classes.repo";
import { ClassPreviewDetail } from "@/modules/classes/components/class-preview-detail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classId: string }>;
}): Promise<Metadata> {
  const { classId } = await params;
  const data = await getClassPreviewDetail(classId);
  if (!data || data.status === "draft") return { title: "Class Preview" };
  return {
    title: `${data.name} - Class Preview`,
    description:
      data.description ||
      `Preview kelas ${data.name} beserta silabus dan arah pembelajaran.`,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const data = await getClassPreviewDetail(classId);
  if (!data || data.status === "draft") notFound();

  return (
    <div className="app-theme min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 sm:py-10">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] px-5 py-4 sm:px-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
            Mandaozi Class
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Preview kelas yang dibagikan. Lihat detail program, tujuan, dan
            silabus pembelajaran di bawah ini.
          </p>
        </div>
        <ClassPreviewDetail data={data} />
      </main>
    </div>
  );
}

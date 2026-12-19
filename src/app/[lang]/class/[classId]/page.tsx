import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getClassPreviewDetail } from "@/db/repositories/classes.repo";
import { getLocale, getTranslations } from "@/i18n/server";
import type { AppLocale } from "@/i18n/routing";
import { ClassPreviewDetail } from "@/features/classes/components/class-preview-detail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; classId: string }>;
}): Promise<Metadata> {
  const { lang, classId } = await params;
  const locale = (lang === "en" || lang === "id" ? lang : "id") as AppLocale;
  const t = await getTranslations({ locale, namespace: "classes" });
  const data = await getClassPreviewDetail(classId);
  if (!data || data.status === "draft") return { title: t("classPreview") };
  return {
    title: `${data.name} - ${t("classPreview")}`,
    description:
      data.description || t("classPreviewMetaDesc", { name: data.name }),
  };
}

function ClassPreviewSkeleton() {
  return (
    <div
      className="app-theme min-h-dvh bg-[var(--bg)] text-[var(--ink)]"
      aria-busy="true"
    >
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 sm:py-10">
        <div className="space-y-2 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] px-5 py-4 sm:px-6">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <div className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-10 w-80 max-w-full" />
          <Skeleton className="h-4 w-56 max-w-full" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ lang: string; classId: string }>;
}) {
  return (
    <Suspense fallback={<ClassPreviewSkeleton />}>
      <ClassPreviewContent params={params} />
    </Suspense>
  );
}

async function ClassPreviewContent({
  params,
}: {
  params: Promise<{ lang: string; classId: string }>;
}) {
  const { classId } = await params;
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("classes");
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
            {t("classPreviewSharedDesc")}
          </p>
        </div>
        <ClassPreviewDetail data={data} locale={locale} />
      </main>
    </div>
  );
}

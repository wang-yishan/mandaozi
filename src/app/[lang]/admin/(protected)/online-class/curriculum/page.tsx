import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listCurricula } from "@/db/repositories/curriculum.repo";
import { CurriculumManager } from "@/modules/class-delivery/components/curriculum-manager";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = "/admin/online-class/curriculum";
  return { title: t("curriculum"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const items = await listCurricula();
  return <CurriculumManager initial={items as any} />;
}

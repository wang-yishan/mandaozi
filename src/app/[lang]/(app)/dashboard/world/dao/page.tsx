import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listRoadmaps } from "@/db/repositories/roadmaps.repo";
import { DaoPage } from "@/modules/world-client";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/world/dao";
  return { title: t("dao"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const roadmaps = await listRoadmaps();
  return <DaoPage roadmaps={roadmaps} />;
}

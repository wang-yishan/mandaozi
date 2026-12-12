import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getDefaultRoadmapId, listRoadmaps } from "@/db/repositories/roadmaps.repo";
import { RoadmapsPage } from "@/modules/roadmaps";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/roadmaps";
  return {
    title: t("roadmaps"),
    alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
  };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const [roadmaps, defaultRoadmapId] = await Promise.all([
    listRoadmaps(),
    getDefaultRoadmapId(),
  ]);
  return <RoadmapsPage roadmaps={roadmaps} defaultRoadmapId={defaultRoadmapId} />;
}

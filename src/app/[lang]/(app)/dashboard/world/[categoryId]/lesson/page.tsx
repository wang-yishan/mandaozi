import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getLearningItemBySource } from "@/db/repositories/mastery.repo";
import { WorldLessonClient } from "@/modules/world-client/ui/components/world-lesson-client";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; categoryId: string }> }): Promise<Metadata> {
  const { lang, categoryId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/world/${categoryId}/lesson`;
  return { title: t("worldLesson"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page(props: {
  params: Promise<{ categoryId: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const sourceRef = `/dashboard/world/${categoryId}/lesson`;
  const learningItem = await getLearningItemBySource("world_lesson", sourceRef);

  return (
    <WorldLessonClient
      categoryId={categoryId}
      learningItemTitle={learningItem?.title ?? null}
      sourceRef={sourceRef}
      learningItemKind={learningItem?.kind ?? null}
      learningItemSourceType={learningItem?.sourceType ?? null}
      learningItemSourceRef={learningItem?.sourceRef ?? null}
      learningItemEstimatedMin={learningItem?.estimatedMin ?? null}
    />
  );
}

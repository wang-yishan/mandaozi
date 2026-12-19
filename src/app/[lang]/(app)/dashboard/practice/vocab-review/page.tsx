import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listVocabulary } from "@/db/repositories/vocabulary.repo";
import { VocabReviewPage } from "@/features/practice/basic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/practice/vocab-review";
  return { title: t("vocabReview"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const vocab = await listVocabulary();
  return <VocabReviewPage vocab={vocab} />;
}

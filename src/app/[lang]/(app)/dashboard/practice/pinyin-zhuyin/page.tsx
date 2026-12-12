import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listPhonicsLessonsByScope } from "@/db/repositories/phonics.repo";
import { PhonicsOverviewPage } from "@/modules/practice-pinyin-zhuyin";
import type { PhonicsLesson, PhonicsScope } from "@/modules/practice-pinyin-zhuyin";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = "/dashboard/practice/pinyin-zhuyin";
  return { title: t("pinyinZhuyin"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const [pinyin, zhuyin] = await Promise.all([
    listPhonicsLessonsByScope("pinyin"),
    listPhonicsLessonsByScope("zhuyin"),
  ]);
  const lessonsByScope = { pinyin, zhuyin } as Record<PhonicsScope, PhonicsLesson[]>;
  return <PhonicsOverviewPage lessonsByScope={lessonsByScope} />;
}

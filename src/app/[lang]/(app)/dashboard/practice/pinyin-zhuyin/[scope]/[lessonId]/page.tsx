import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getPhonicsLesson,
  getPhonicsRulesByIds,
  getPhonicsSymbolsByIds,
} from "@/db/repositories/phonics.repo";
import { LessonDetailPage } from "@/modules/practice-pinyin-zhuyin";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; scope: string; lessonId: string }> }): Promise<Metadata> {
  const { lang, scope, lessonId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/practice/pinyin-zhuyin/${scope}/${lessonId}`;
  if (scope === "pinyin" || scope === "zhuyin") {
    const lesson = await getPhonicsLesson(scope, lessonId);
    if (lesson) {
      return {
        title: `${lesson.title} - ${t("pinyinZhuyin")}`,
        alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } },
      };
    }
  }
  return { title: t("pinyinZhuyin"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page(props: {
  params: Promise<{ scope: string; lessonId: string }>;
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
  params: Promise<{ scope: string; lessonId: string }>;
}) {
  const { scope, lessonId } = await params;
  if (scope !== "pinyin" && scope !== "zhuyin") notFound();

  const lesson = await getPhonicsLesson(scope, lessonId);
  if (!lesson) notFound();

  const [symbols, rules] = await Promise.all([
    getPhonicsSymbolsByIds(lesson.symbolIds),
    getPhonicsRulesByIds(lesson.ruleIds),
  ]);

  return <LessonDetailPage scope={scope} lesson={lesson} symbols={symbols} rules={rules} />;
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getPhonicsExercisesByIds,
  getPhonicsLesson,
} from "@/db/repositories/phonics.repo";
import { SessionPage } from "@/modules/practice-pinyin-zhuyin";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; scope: string; lessonId: string }> }): Promise<Metadata> {
  const { lang, scope, lessonId } = await params;
  const t = await getTranslations({ locale: lang, namespace: "dashboard" });
  const base = `/dashboard/practice/pinyin-zhuyin/${scope}/${lessonId}/practice`;
  const lesson = (scope === "pinyin" || scope === "zhuyin") ? await getPhonicsLesson(scope, lessonId) : null;
  const title = lesson ? `${t("practiceLabel")} - ${lesson.title}` : t("practiceLabel");
  return { title, alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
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

  const exercises = await getPhonicsExercisesByIds(lesson.exerciseIds);
  return <SessionPage scope={scope} lesson={lesson} exercises={exercises} mode="practice" />;
}

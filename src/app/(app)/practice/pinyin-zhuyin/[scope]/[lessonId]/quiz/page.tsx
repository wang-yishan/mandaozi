export const instant = false;

import { notFound } from "next/navigation";
import {
  getPhonicsExercisesByIds,
  getPhonicsLesson,
} from "@/db/repositories/phonics.repo";
import { SessionPage } from "@/modules/practice-pinyin-zhuyin";

export default async function Page({
  params,
}: {
  params: Promise<{ scope: string; lessonId: string }>;
}) {
  const { scope, lessonId } = await params;
  if (scope !== "pinyin" && scope !== "zhuyin") notFound();

  const lesson = await getPhonicsLesson(scope, lessonId);
  if (!lesson) notFound();

  const exercises = await getPhonicsExercisesByIds(lesson.quizExerciseIds);
  return <SessionPage scope={scope} lesson={lesson} exercises={exercises} mode="quiz" />;
}

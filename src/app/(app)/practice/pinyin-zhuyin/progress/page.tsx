export const instant = false;

import { listPhonicsLessonsByScope } from "@/db/repositories/phonics.repo";
import { PhonicsProgressPage } from "@/modules/practice-pinyin-zhuyin";

export default async function Page() {
  const [pinyin, zhuyin] = await Promise.all([
    listPhonicsLessonsByScope("pinyin"),
    listPhonicsLessonsByScope("zhuyin"),
  ]);
  return <PhonicsProgressPage lessonsByScope={{ pinyin, zhuyin }} />;
}

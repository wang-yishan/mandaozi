export const instant = false;

import { listPhonicsLessonsByScope } from "@/db/repositories/phonics.repo";
import { PhonicsOverviewPage } from "@/modules/practice-pinyin-zhuyin";

export default async function Page() {
  const [pinyin, zhuyin] = await Promise.all([
    listPhonicsLessonsByScope("pinyin"),
    listPhonicsLessonsByScope("zhuyin"),
  ]);
  return <PhonicsOverviewPage lessonsByScope={{ pinyin, zhuyin }} />;
}

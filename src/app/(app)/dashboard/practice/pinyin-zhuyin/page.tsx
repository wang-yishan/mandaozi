import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listPhonicsLessonsByScope } from "@/db/repositories/phonics.repo";
import { PhonicsOverviewPage } from "@/modules/practice-pinyin-zhuyin";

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
  return <PhonicsOverviewPage lessonsByScope={{ pinyin, zhuyin }} />;
}

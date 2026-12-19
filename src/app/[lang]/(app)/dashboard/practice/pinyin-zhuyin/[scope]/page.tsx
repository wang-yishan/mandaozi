import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { listPhonicsLessonsByScope } from "@/db/repositories/phonics.repo";
import { ScopePage } from "@/features/practice/pinyin-zhuyin";

export default function Page(props: {
  params: Promise<{ scope: string }>;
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
  params: Promise<{ scope: string }>;
}) {
  const { scope } = await params;
  if (scope !== "pinyin" && scope !== "zhuyin") notFound();
  const lessons = await listPhonicsLessonsByScope(scope);
  return <ScopePage scope={scope} lessons={lessons} />;
}

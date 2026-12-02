import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listCurricula } from "@/db/repositories/curriculum.repo";
import { CurriculumManager } from "@/modules/class-delivery/components/curriculum-manager";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const items = await listCurricula();
  return <CurriculumManager initial={items as any} />;
}

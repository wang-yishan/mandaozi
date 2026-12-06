import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { listRoadmaps } from "@/db/repositories/roadmaps.repo";
import { DaoPage } from "@/modules/world-client";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const roadmaps = await listRoadmaps();
  return <DaoPage roadmaps={roadmaps} />;
}

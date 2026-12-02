import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getDefaultRoadmapId, listRoadmaps } from "@/db/repositories/roadmaps.repo";
import { RoadmapsPage } from "@/modules/roadmaps";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const [roadmaps, defaultRoadmapId] = await Promise.all([
    listRoadmaps(),
    getDefaultRoadmapId(),
  ]);
  return <RoadmapsPage roadmaps={roadmaps} defaultRoadmapId={defaultRoadmapId} />;
}

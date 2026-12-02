import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { WorldProgressView } from "@/modules/world/components/progress/world-progress-view";
import { getPlayerWorlds } from "@/modules/world/server/world-data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const worlds = await getPlayerWorlds();
  return <WorldProgressView worlds={worlds} />;
}

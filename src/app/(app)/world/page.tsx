import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { WorldExplorerView } from "@/modules/world/components/explorer/world-explorer-view";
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
  return <WorldExplorerView worlds={worlds} />;
}

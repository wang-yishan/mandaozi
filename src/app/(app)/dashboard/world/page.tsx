import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldExplorerView } from "@/modules/world-client/ui/components/explorer/world-explorer-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect("/login");
  return (
    <>
      <WorldProgressHydrator progress={ctx.progress} />
      <WorldExplorerView worlds={ctx.worlds} />
    </>
  );
}

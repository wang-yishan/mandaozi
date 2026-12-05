import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldProgressView } from "@/modules/world/components/progress/world-progress-view";
import { WorldProgressHydrator } from "@/modules/world/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world/server/world-access";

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
      <WorldProgressView worlds={ctx.worlds} />
    </>
  );
}

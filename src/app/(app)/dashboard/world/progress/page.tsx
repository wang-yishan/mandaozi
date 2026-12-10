import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldProgressView } from "@/modules/world-client/ui/components/progress/world-progress-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { UserQuestLog } from "@/modules/world-client/ui/components/progress/user-quest-log";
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
      <WorldProgressView worlds={ctx.worlds} />
      <div className="mx-auto mt-6 max-w-[1100px]">
        <UserQuestLog />
      </div>
    </>
  );
}

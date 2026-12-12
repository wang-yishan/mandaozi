import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { RewardsEditor } from "@/modules/world-management/components/rewards/rewards-editor";


export default function WorldRewardsPage(props: {
  params: Promise<{ worldId: string }>;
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
  params: Promise<{ worldId: string }>;
}) {
  const { worldId } = await params;
  const aggregate = await getCmsWorldAggregate(worldId);
  if (!aggregate) notFound();
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black tracking-tight">Rewards & Unlocks</h2>
        <p className="text-sm text-[var(--muted)]">
          Atur reward world/quest dan requirement unlock/completion.
        </p>
      </div>
      <RewardsEditor world={aggregate.world} quests={aggregate.quests} />
    </div>
  );
}

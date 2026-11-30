import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { RewardsEditor } from "@/modules/world-admin/components/rewards/rewards-editor";

export const instant = false;


export default async function WorldRewardsPage({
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

import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { QuestsEditor } from "@/modules/world-admin/components/quests/quests-editor";

export const instant = false;


export default async function WorldQuestsPage({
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
        <h2 className="text-xl font-black tracking-tight">Quests</h2>
        <p className="text-sm text-[var(--muted)]">
          Kelola quest, objective, challenge config, reward, dan activity
          attachment.
        </p>
      </div>
      <QuestsEditor
        worldId={worldId}
        initialQuests={aggregate.quests}
        initialActivities={aggregate.activities}
        locations={aggregate.locations}
        scenarios={aggregate.scenarios}
      />
    </div>
  );
}

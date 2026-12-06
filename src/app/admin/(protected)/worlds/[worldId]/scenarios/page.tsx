import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { ScenariosEditor } from "@/modules/world-management/components/scenarios/scenarios-editor";


export default function WorldScenariosPage(props: {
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
        <h2 className="text-xl font-black tracking-tight">Scenarios</h2>
        <p className="text-sm text-[var(--muted)]">
          Buat skenario naratif untuk tiap lokasi.
        </p>
      </div>
      <ScenariosEditor
        worldId={worldId}
        initialScenarios={aggregate.scenarios}
        locations={aggregate.locations}
        npcs={aggregate.npcs}
        quests={aggregate.quests}
      />
    </div>
  );
}

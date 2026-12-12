import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { ActivitiesEditor } from "@/modules/world-management/components/activities/activities-editor";


export default function WorldActivitiesPage(props: {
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
        <h2 className="text-xl font-black tracking-tight">Activities</h2>
        <p className="text-sm text-[var(--muted)]">
          Kelola activity library dan payload latihan.
        </p>
      </div>
      <ActivitiesEditor
        worldId={worldId}
        initialQuests={aggregate.quests}
        initialActivities={aggregate.activities}
      />
    </div>
  );
}

import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { LocationsEditor } from "@/modules/world-management/components/locations/locations-editor";


export default function WorldLocationsPage(props: {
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
        <h2 className="text-xl font-black tracking-tight">Locations</h2>
        <p className="text-sm text-[var(--muted)]">
          Kelola lokasi dalam region dan scene aset.
        </p>
      </div>
      <LocationsEditor
        worldId={worldId}
        initialLocations={aggregate.locations}
        regions={aggregate.regions}
      />
    </div>
  );
}

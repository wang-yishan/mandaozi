import { notFound } from "next/navigation";
import { getCmsWorldAggregate } from "@/db/repositories/world-cms.repo";
import { RegionsEditor } from "@/modules/world-admin/components/map-regions/regions-editor";

export const instant = false;


export default async function WorldMapPage({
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
        <h2 className="text-xl font-black tracking-tight">Map & Regions</h2>
        <p className="text-sm text-[var(--muted)]">
          Atur region world, urutan, dan metadata peta.
        </p>
      </div>
      <RegionsEditor worldId={worldId} initialRegions={aggregate.regions} />
    </div>
  );
}

import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WorldMapView } from "@/modules/world/components/map/world-map-view";
import { getPlayerWorldById, getPlayerWorlds } from "@/modules/world/server/world-data";

export default function Page(props: {
  params: Promise<{ categoryId: string }>;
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
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const world = await getPlayerWorldById(categoryId);
  if (!world) notFound();
  const allWorlds = await getPlayerWorlds();
  return <WorldMapView world={world} allWorlds={allWorlds} />;
}

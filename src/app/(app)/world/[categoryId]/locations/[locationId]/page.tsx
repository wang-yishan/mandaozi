import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LocationDetailView } from "@/modules/world/components/location/location-detail-view";
import { getPlayerLocationById, getPlayerNpcById } from "@/modules/world/server/world-data";

export default function Page(props: {
  params: Promise<{ categoryId: string; locationId: string }>;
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
  params: Promise<{ categoryId: string; locationId: string }>;
}) {
  const { categoryId, locationId } = await params;
  const found = await getPlayerLocationById(categoryId, locationId);
  if (!found) notFound();
  const npcs = (await Promise.all(found.location.scenario.npcIds.map((id) => getPlayerNpcById(id))))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  return (
    <LocationDetailView
      world={found.world}
      region={found.region}
      location={found.location}
      npcs={npcs}
    />
  );
}

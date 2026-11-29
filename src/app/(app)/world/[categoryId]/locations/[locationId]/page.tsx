import { LocationDetailView } from "@/modules/world/components/location/location-detail-view";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; locationId: string }>;
}) {
  const { categoryId, locationId } = await params;
  return <LocationDetailView worldId={categoryId} locationId={locationId} />;
}

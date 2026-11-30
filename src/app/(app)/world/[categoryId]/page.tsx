import { notFound } from "next/navigation";
import { WorldMapView } from "@/modules/world/components/map/world-map-view";
import { getPlayerWorldById, getPlayerWorlds } from "@/modules/world/server/world-data";

export const instant = false;

export default async function Page({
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

import { listRoadmaps } from "@/db/repositories/roadmaps.repo";
import { listWorldCategories } from "@/db/repositories/world.repo";
import { CategoryPage } from "@/modules/world";
import { WorldMapView } from "@/modules/world/components/map/world-map-view";
import { getWorldById } from "@/modules/world/mock/worlds";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const world = getWorldById(categoryId);
  if (world) {
    return <WorldMapView worldId={categoryId} />;
  }

  const [categories, roadmaps] = await Promise.all([
    listWorldCategories(),
    listRoadmaps(),
  ]);
  return (
    <CategoryPage
      categoryId={categoryId}
      categories={categories}
      roadmaps={roadmaps}
    />
  );
}

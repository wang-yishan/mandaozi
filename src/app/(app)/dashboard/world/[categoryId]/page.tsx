import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorldMapView } from "@/modules/world-client/ui/components/map/world-map-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";
import { worldRoutes } from "@/modules/world-client/utils/routes";
import { isWorldAccessible } from "@/modules/world-client/utils/world-progression";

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
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect("/login");

  const world = ctx.worlds.find((w) => w.id === categoryId);
  if (!world) notFound();

  // DB/auth authoritative guard: locked worlds cannot be opened directly.
  if (!isWorldAccessible(world, ctx.progress, ctx.worlds)) {
    redirect(worldRoutes.explorer());
  }

  return (
    <>
      <WorldProgressHydrator progress={ctx.progress} />
      <WorldMapView world={world} allWorlds={ctx.worlds} />
    </>
  );
}

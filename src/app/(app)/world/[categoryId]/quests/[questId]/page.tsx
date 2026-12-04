import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { QuestDetailView } from "@/modules/world/components/quest/quest-detail-view";
import { WorldProgressHydrator } from "@/modules/world/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world/server/world-access";
import { getPlayerQuestById } from "@/modules/world/server/world-data";
import { worldRoutes } from "@/modules/world/utils/routes";
import { isWorldAccessible } from "@/modules/world/utils/world-progression";

export default function Page(props: {
  params: Promise<{ categoryId: string; questId: string }>;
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
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect("/login");

  const world = ctx.worlds.find((w) => w.id === categoryId);
  if (!world) notFound();
  if (!isWorldAccessible(world, ctx.progress, ctx.worlds)) {
    redirect(worldRoutes.explorer());
  }

  const quest = await getPlayerQuestById(questId);
  if (!quest || quest.worldId !== categoryId) notFound();

  return (
    <>
      <WorldProgressHydrator progress={ctx.progress} />
      <QuestDetailView
        worldId={categoryId}
        quest={quest}
        allWorlds={ctx.worlds}
      />
    </>
  );
}

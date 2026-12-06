import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { QuestPlayerView } from "@/modules/world-client/ui/components/player/quest-player-view";
import { WorldProgressHydrator } from "@/modules/world-client/ui/components/world-progress-hydrator";
import { getWorldAccessContext } from "@/modules/world-client/composition/world-access";
import {
  getPlayerActivitiesByQuestId,
  getPlayerQuestById,
} from "@/modules/world-client/composition/world-data";
import { worldRoutes } from "@/modules/world-client/utils/routes";
import { isWorldAccessible } from "@/modules/world-client/utils/world-progression";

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
  const activities = await getPlayerActivitiesByQuestId(questId);

  return (
    <>
      <WorldProgressHydrator progress={ctx.progress} />
      <QuestPlayerView
        worldId={categoryId}
        quest={quest}
        activities={activities}
        allWorlds={ctx.worlds}
      />
    </>
  );
}

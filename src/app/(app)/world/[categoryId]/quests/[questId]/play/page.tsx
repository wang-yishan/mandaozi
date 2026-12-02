import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { QuestPlayerView } from "@/modules/world/components/player/quest-player-view";
import { getPlayerActivitiesByQuestId, getPlayerQuestById } from "@/modules/world/server/world-data";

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
  const quest = await getPlayerQuestById(questId);
  if (!quest) notFound();
  const activities = await getPlayerActivitiesByQuestId(questId);
  return <QuestPlayerView worldId={categoryId} quest={quest} activities={activities} />;
}

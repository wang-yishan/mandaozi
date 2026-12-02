import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { QuestDetailView } from "@/modules/world/components/quest/quest-detail-view";
import { getPlayerQuestById } from "@/modules/world/server/world-data";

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
  return <QuestDetailView worldId={categoryId} quest={quest} />;
}

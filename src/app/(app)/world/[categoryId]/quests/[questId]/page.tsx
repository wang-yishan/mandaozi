import { notFound } from "next/navigation";
import { QuestDetailView } from "@/modules/world/components/quest/quest-detail-view";
import { getPlayerQuestById } from "@/modules/world/server/world-data";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  const quest = await getPlayerQuestById(questId);
  if (!quest) notFound();
  return <QuestDetailView worldId={categoryId} quest={quest} />;
}

import { notFound } from "next/navigation";
import { QuestCompleteView } from "@/modules/world/components/quest/quest-complete-view";
import { getPlayerQuestById, getPlayerQuestsByLocationId, getPlayerWorlds } from "@/modules/world/server/world-data";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  const quest = await getPlayerQuestById(questId);
  if (!quest) notFound();
  const locationQuests = await getPlayerQuestsByLocationId(quest.locationId);
  const allWorlds = await getPlayerWorlds();
  return <QuestCompleteView worldId={categoryId} quest={quest} locationQuests={locationQuests} allWorlds={allWorlds} />;
}

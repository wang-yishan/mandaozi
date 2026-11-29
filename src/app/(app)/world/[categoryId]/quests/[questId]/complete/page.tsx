import { QuestCompleteView } from "@/modules/world/components/quest/quest-complete-view";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  return <QuestCompleteView worldId={categoryId} questId={questId} />;
}

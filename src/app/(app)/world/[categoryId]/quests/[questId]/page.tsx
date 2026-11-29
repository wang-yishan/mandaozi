import { QuestDetailView } from "@/modules/world/components/quest/quest-detail-view";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  return <QuestDetailView worldId={categoryId} questId={questId} />;
}

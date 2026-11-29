import { QuestPlayerView } from "@/modules/world/components/player/quest-player-view";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ categoryId: string; questId: string }>;
}) {
  const { categoryId, questId } = await params;
  return <QuestPlayerView worldId={categoryId} questId={questId} />;
}

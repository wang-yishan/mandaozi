import type { WorldPrototypeProgress } from "../types/progress";
import type { Quest } from "../types/quest";
import type { Location, QuestState, World, WorldStatus } from "../types/world";

export function resolveWorldStatus(
  world: World,
  progress: WorldPrototypeProgress,
): WorldStatus {
  return progress.worlds[world.id] ?? world.status;
}

export function resolveLocationStatus(
  location: Location,
  progress: WorldPrototypeProgress,
): WorldStatus {
  return progress.locations[location.id] ?? location.status;
}

export function resolveQuestStatus(
  quest: Quest | { id: string; status: QuestState },
  progress: WorldPrototypeProgress,
): QuestState {
  return progress.quests[quest.id] ?? quest.status;
}

export function getWorldProgressPercent(
  world: World,
  progress: WorldPrototypeProgress,
) {
  const locations = world.regions.flatMap((r) => r.locations);
  const total = locations.length;
  if (!total) return 0;
  const done = locations.filter(
    (l) => resolveLocationStatus(l, progress) === "completed",
  ).length;
  return Math.round((done / total) * 100);
}

export function getLocationProgressPercent(
  location: Location,
  progress: WorldPrototypeProgress,
) {
  const mainQuests = location.quests.filter((q) => q.type === "main");
  const tracked = mainQuests.length > 0 ? mainQuests : location.quests;
  const total = tracked.length;
  if (!total) return 0;
  const done = tracked.filter(
    (q) => resolveQuestStatus(q, progress) === "completed",
  ).length;
  return Math.round((done / total) * 100);
}

export function getQuestProgressPercent(
  quest: Quest,
  progress: WorldPrototypeProgress,
) {
  const total = quest.activityIds.length;
  if (!total) return 0;
  const done = quest.activityIds.filter(
    (id) => progress.activities[id]?.completed,
  ).length;
  return Math.round((done / total) * 100);
}

export function countCompletedQuests(
  world: World,
  progress: WorldPrototypeProgress,
) {
  const quests = world.regions.flatMap((r) =>
    r.locations.flatMap((l) => l.quests),
  );
  return quests.filter((q) => resolveQuestStatus(q, progress) === "completed")
    .length;
}

export function countTotalQuests(
  world: World,
  progress: WorldPrototypeProgress,
) {
  void progress;
  return world.regions.flatMap((r) => r.locations.flatMap((l) => l.quests))
    .length;
}

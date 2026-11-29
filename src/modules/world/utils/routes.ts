export const worldRoutes = {
  explorer: () => "/world",
  world: (worldId: string) => `/world/${worldId}`,
  location: (worldId: string, locationId: string) =>
    `/world/${worldId}/locations/${locationId}`,
  quest: (worldId: string, questId: string) =>
    `/world/${worldId}/quests/${questId}`,
  questPlay: (worldId: string, questId: string) =>
    `/world/${worldId}/quests/${questId}/play`,
  questComplete: (worldId: string, questId: string) =>
    `/world/${worldId}/quests/${questId}/complete`,
  progress: () => "/world/progress",
  dao: () => "/world/dao",
};

export const worldRoutes = {
  explorer: () => "/dashboard/world",
  world: (worldId: string) => `/dashboard/world/${worldId}`,
  location: (worldId: string, locationId: string) =>
    `/dashboard/world/${worldId}/locations/${locationId}`,
  quest: (worldId: string, questId: string) =>
    `/dashboard/world/${worldId}/quests/${questId}`,
  questPlay: (worldId: string, questId: string) =>
    `/dashboard/world/${worldId}/quests/${questId}/play`,
  questComplete: (worldId: string, questId: string) =>
    `/dashboard/world/${worldId}/quests/${questId}/complete`,
  progress: () => "/dashboard/world/progress",
  dao: () => "/dashboard/world/dao",
};

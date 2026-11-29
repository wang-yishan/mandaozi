export type WorldStatus = "locked" | "available" | "in_progress" | "completed";

export interface WorldReward {
  exp: number;
  badge?: string;
  unlocks?: string[];
}

export interface World {
  id: string;
  slug: string;
  order: number;
  name: string;
  subtitle: string;
  theme: string;
  description: string;
  coverGradient: string;
  coverAccent: string;
  icon: string;
  status: WorldStatus;
  totalExp: number;
  regions: Region[];
}

export interface Region {
  id: string;
  worldId: string;
  order: number;
  name: string;
  description: string;
  locations: Location[];
}

export interface Location {
  id: string;
  worldId: string;
  regionId: string;
  order: number;
  name: string;
  description: string;
  sceneEmoji: string;
  sceneGradient: string;
  status: WorldStatus;
  scenario: Scenario;
  quests: QuestSummary[];
}

export interface Scenario {
  id: string;
  locationId: string;
  title: string;
  narrative: string;
  goal: string;
  npcIds: string[];
  questIds: string[];
}

export interface QuestSummary {
  id: string;
  locationId: string;
  scenarioId: string;
  type: QuestType;
  order: number;
  title: string;
  description: string;
  status: QuestState;
  reward: WorldReward;
  objectiveCount: number;
}

export type QuestType = "main" | "side" | "challenge";
export type QuestState = WorldStatus;

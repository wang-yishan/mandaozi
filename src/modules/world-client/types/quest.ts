import type { QuestState, QuestType, WorldReward } from "./world";

export interface Quest {
  id: string;
  worldId: string;
  locationId: string;
  scenarioId: string;
  type: QuestType;
  order: number;
  title: string;
  description: string;
  story: string;
  requirements: QuestRequirement[];
  objectives: QuestObjective[];
  reward: WorldReward;
  status: QuestState;
  activityIds: string[];
}

export interface QuestRequirement {
  id: string;
  text: string;
  met: boolean;
  targetId?: string;
  mode?: "done" | "percentage";
  targetPercent?: number;
}

export interface QuestObjective {
  id: string;
  questId: string;
  text: string;
  required: boolean;
  targetActivityId?: string;
}

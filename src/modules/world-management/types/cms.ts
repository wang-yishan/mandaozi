import type {
  ActivityKind,
  QuestActivity,
} from "@/modules/world-client/types/activity";
import type { Dialogue, Npc } from "@/modules/world-client/types/npc";
import type {
  Quest,
  QuestObjective,
  QuestRequirement,
} from "@/modules/world-client/types/quest";
import type {
  QuestType,
  WorldRequirement,
  WorldReward,
} from "@/modules/world-client/types/world";

export type ContentStatus = "draft" | "preview" | "published" | "archived";

export interface CmsMeta {
  contentStatus: ContentStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
}

export interface CmsWorld extends CmsMeta {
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
  mapImageUrl?: string | null;
  totalExp: number;
  unlockRequirements: WorldRequirement[];
  completionRequirements: WorldRequirement[];
}

export interface CmsRegion {
  id: string;
  worldId: string;
  order: number;
  name: string;
  description: string;
  mapX?: number | null;
  mapY?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsLocation {
  id: string;
  worldId: string;
  regionId: string;
  order: number;
  name: string;
  description: string;
  sceneEmoji: string;
  sceneGradient: string;
  backgroundImageUrl?: string | null;
  mapX?: number | null;
  mapY?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsScenario {
  id: string;
  worldId: string;
  locationId: string;
  title: string;
  narrative: string;
  goal: string;
  npcIds: string[];
  questIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CmsNpc extends Npc {
  worldId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CmsDialogue extends Dialogue {
  worldId: string;
  scenarioId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ChallengeConfig = {
  timeLimitSeconds?: number | null;
  maxAttempts?: number | null;
  passScorePercent?: number | null;
};

export interface CmsQuest extends Omit<Quest, "status"> {
  contentStatus: ContentStatus;
  challengeConfig?: ChallengeConfig | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsObjective extends QuestObjective {
  worldId: string;
  createdAt: string;
  updatedAt: string;
}

export type CmsActivity = QuestActivity & {
  worldId: string;
  createdAt: string;
  updatedAt: string;
};

export interface CmsWorldAggregate {
  world: CmsWorld;
  regions: CmsRegion[];
  locations: CmsLocation[];
  scenarios: CmsScenario[];
  npcs: CmsNpc[];
  dialogues: CmsDialogue[];
  quests: CmsQuest[];
  objectives: CmsObjective[];
  activities: CmsActivity[];
}

export interface PublishValidationIssue {
  severity: "error" | "warning";
  entityType:
    | "world"
    | "region"
    | "location"
    | "scenario"
    | "npc"
    | "dialogue"
    | "quest"
    | "objective"
    | "activity"
    | "reward"
    | "requirement";
  entityId?: string;
  path: string;
  message: string;
}

export interface PublishValidationResult {
  ok: boolean;
  issues: PublishValidationIssue[];
}

export type {
  QuestType,
  WorldReward,
  WorldRequirement,
  QuestRequirement,
  ActivityKind,
};

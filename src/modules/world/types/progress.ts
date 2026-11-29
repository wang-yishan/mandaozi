import type { WorldStatus } from "./world";

export interface WorldPrototypeProgress {
  worlds: Record<string, WorldStatus>;
  locations: Record<string, WorldStatus>;
  quests: Record<string, WorldStatus>;
  activities: Record<
    string,
    { completed: boolean; correct?: boolean; score?: number }
  >;
  dialogueResponses: Record<string, string>; // dialogueId -> responseOptionId
  expEarned: number;
  lastPlayedQuestId?: string;
}

export const EMPTY_WORLD_PROGRESS: WorldPrototypeProgress = {
  worlds: {},
  locations: {},
  quests: {},
  activities: {},
  dialogueResponses: {},
  expEarned: 0,
};

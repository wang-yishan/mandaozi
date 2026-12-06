import type { QuestActivity } from "../types/activity";
import type { Npc } from "../types/npc";
import type { WorldPrototypeProgress } from "../types/progress";
import type { Quest } from "../types/quest";
import type { World } from "../types/world";

/**
 * Read port for published world content (global, same for every user).
 * Implementations: DB (production), mock (tests/dev fallback).
 */
export interface WorldContentReader {
  listPublishedWorlds(): Promise<World[]>;
  getWorldById(worldId: string): Promise<World | undefined>;
  getQuestById(questId: string): Promise<Quest | undefined>;
  getQuestsByLocationId(locationId: string): Promise<Quest[]>;
  getActivitiesByQuestId(questId: string): Promise<QuestActivity[]>;
  getNpcById(npcId: string): Promise<Npc | undefined>;
}

/**
 * Read/write port for per-user world progress (events are the source of truth).
 */
export interface WorldProgressStore {
  getProgress(userId: string): Promise<WorldPrototypeProgress>;
  hasEvent(input: {
    userId: string;
    eventType: string;
    worldId?: string;
    questId?: string;
    activityId?: string;
  }): Promise<boolean>;
  recordEvent(input: {
    id: string;
    userId: string;
    worldId: string;
    locationId?: string | null;
    questId?: string | null;
    activityId?: string | null;
    eventType: string;
    score?: number | null;
    exp?: number;
    payload?: Record<string, unknown>;
  }): Promise<void>;
}

export type WorldEventType =
  | "quest_started"
  | "quest_completed"
  | "activity_completed"
  | "world_completed";

export type RecordWorldEventInput = {
  worldId: string;
  locationId?: string | null;
  questId?: string | null;
  activityId?: string | null;
  eventType: WorldEventType;
  score?: number | null;
  exp?: number;
};

export type RecordWorldEventResult =
  | { ok: true; deduped?: true }
  | {
      ok: false;
      reason:
        | "no-session"
        | "invalid-world"
        | "world-locked"
        | "invalid-location"
        | "invalid-quest"
        | "invalid-activity"
        | "error";
    };

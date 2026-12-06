import {
  getPlayerWorldProgress,
  hasWorldPlayerEvent,
  recordWorldPlayerEvent,
} from "@/db/repositories/world-progress.repo";
import type { WorldProgressStore } from "../../ports";

/** DB-backed per-user progress store (cms_world_player_events is the source of truth). */
export class DbWorldProgressStore implements WorldProgressStore {
  getProgress(userId: string) {
    return getPlayerWorldProgress(userId);
  }
  hasEvent(input: {
    userId: string;
    eventType: string;
    worldId?: string;
    questId?: string;
    activityId?: string;
  }) {
    return hasWorldPlayerEvent(input);
  }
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
  }) {
    return recordWorldPlayerEvent(input);
  }
}

export const dbWorldProgressStore = new DbWorldProgressStore();

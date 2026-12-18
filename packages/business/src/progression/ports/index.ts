import type { ProgressionContext } from "../types";

/**
 * Port: provides progression context for a user+roadmap.
 * Web implementation reads from DB; mobile can read from local store/API.
 */
export interface ProgressionContextReader {
  getContext(userId: string, roadmapId: string): Promise<ProgressionContext>;
}

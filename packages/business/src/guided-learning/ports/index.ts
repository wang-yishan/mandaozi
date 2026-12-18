import type { GuidedNodeInput } from "../types";

/** Port: supplies guided-learning inputs for a user/roadmap scope. */
export interface GuidedLearningInputReader {
  listNodes(userId: string, roadmapId: string): Promise<GuidedNodeInput[]>;
}

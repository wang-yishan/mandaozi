import { MOCK_ACTIVITIES } from "../../mock/activities";
import { MOCK_NPCS } from "../../mock/npcs";
import { MOCK_QUESTS } from "../../mock/quests";
import { MOCK_WORLDS } from "../../mock/worlds";
import type { WorldContentReader } from "../../ports";

/** Mock/in-memory content reader. Useful for tests and local fallback. */
export class MockWorldContentReader implements WorldContentReader {
  async listPublishedWorlds() {
    return MOCK_WORLDS;
  }
  async getWorldById(worldId: string) {
    return MOCK_WORLDS.find((w) => w.id === worldId);
  }
  async getQuestById(questId: string) {
    return MOCK_QUESTS.find((q) => q.id === questId);
  }
  async getQuestsByLocationId(locationId: string) {
    return MOCK_QUESTS.filter((q) => q.locationId === locationId).sort(
      (a, b) => a.order - b.order,
    );
  }
  async getActivitiesByQuestId(questId: string) {
    return MOCK_ACTIVITIES.filter((a) => a.questId === questId);
  }
  async getNpcById(npcId: string) {
    return MOCK_NPCS.find((n) => n.id === npcId);
  }
}

export const mockWorldContentReader = new MockWorldContentReader();

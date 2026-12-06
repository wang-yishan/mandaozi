import { cacheLife, cacheTag } from "next/cache";
import {
  getCmsWorldAggregate,
  listCmsWorlds,
} from "@/db/repositories/world-cms.repo";
import {
  cmsAggregateToActivities,
  cmsAggregateToNpcs,
  cmsAggregateToPlayerWorld,
  cmsAggregateToQuest,
} from "../../domain/cms-to-player";
import type { WorldContentReader } from "../../ports";
import type { QuestActivity } from "../../types/activity";
import type { Npc } from "../../types/npc";
import type { Quest } from "../../types/quest";
import type { World } from "../../types/world";

type PublishedBundle = {
  worlds: World[];
  quests: Quest[];
  activities: QuestActivity[];
  npcs: Npc[];
};

async function loadPublishedBundle(): Promise<PublishedBundle | null> {
  "use cache";
  cacheTag("worlds", "published-worlds");
  cacheLife("minutes");
  try {
    const cmsWorlds = (await listCmsWorlds()).filter(
      (w) => w.contentStatus === "published",
    );
    const aggregates = (
      await Promise.all(cmsWorlds.map((w) => getCmsWorldAggregate(w.id)))
    ).filter((a): a is NonNullable<typeof a> => Boolean(a));
    const worlds = aggregates
      .map(cmsAggregateToPlayerWorld)
      .sort((a, b) => a.order - b.order);
    const quests = aggregates.flatMap((a) => a.quests.map(cmsAggregateToQuest));
    const activities = aggregates.flatMap(cmsAggregateToActivities);
    const npcs = aggregates.flatMap(cmsAggregateToNpcs);
    return { worlds, quests, activities, npcs };
  } catch (error) {
    console.error(
      "[world-client] Failed to load published world bundle from DB/CMS:",
      error,
    );
    return null;
  }
}

function emptyBundle(): PublishedBundle {
  return { worlds: [], quests: [], activities: [], npcs: [] };
}

async function bundle(): Promise<PublishedBundle> {
  return (await loadPublishedBundle()) ?? emptyBundle();
}

/** DB-backed content reader (global published content). */
export class DbWorldContentReader implements WorldContentReader {
  async listPublishedWorlds(): Promise<World[]> {
    return (await bundle()).worlds;
  }
  async getWorldById(worldId: string): Promise<World | undefined> {
    return (await bundle()).worlds.find((w) => w.id === worldId);
  }
  async getQuestById(questId: string): Promise<Quest | undefined> {
    return (await bundle()).quests.find((q) => q.id === questId);
  }
  async getQuestsByLocationId(locationId: string): Promise<Quest[]> {
    return (await bundle()).quests
      .filter((q) => q.locationId === locationId)
      .sort((a, b) => a.order - b.order);
  }
  async getActivitiesByQuestId(questId: string): Promise<QuestActivity[]> {
    return (await bundle()).activities.filter((a) => a.questId === questId);
  }
  async getNpcById(npcId: string): Promise<Npc | undefined> {
    return (await bundle()).npcs.find((n) => n.id === npcId);
  }
}

export const dbWorldContentReader = new DbWorldContentReader();

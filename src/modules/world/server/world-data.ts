import { cacheLife, cacheTag } from "next/cache";
import { getCmsWorldAggregate, listCmsWorlds } from "@/db/repositories/world-cms.repo";
import {
  cmsAggregateToActivities,
  cmsAggregateToNpcs,
  cmsAggregateToPlayerWorld,
  cmsAggregateToQuest,
} from "./cms-to-player";
import type { QuestActivity } from "../types/activity";
import type { Npc } from "../types/npc";
import type { Quest } from "../types/quest";
import type { World } from "../types/world";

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
    const cmsWorlds = (await listCmsWorlds()).filter((w) => w.contentStatus === "published");
    const aggregates = (
      await Promise.all(cmsWorlds.map((w) => getCmsWorldAggregate(w.id)))
    ).filter((a): a is NonNullable<typeof a> => Boolean(a));
    const worlds = aggregates.map(cmsAggregateToPlayerWorld).sort((a, b) => a.order - b.order);
    const quests = aggregates.flatMap((a) => a.quests.map(cmsAggregateToQuest));
    const activities = aggregates.flatMap(cmsAggregateToActivities);
    const npcs = aggregates.flatMap(cmsAggregateToNpcs);
    return { worlds, quests, activities, npcs };
  } catch {
    return null;
  }
}

function emptyBundle(): PublishedBundle {
  return { worlds: [], quests: [], activities: [], npcs: [] };
}

async function bundle(): Promise<PublishedBundle> {
  return (await loadPublishedBundle()) ?? emptyBundle();
}

export async function getPlayerWorlds(): Promise<World[]> {
  return (await bundle()).worlds;
}

export async function getPlayerWorldById(id: string): Promise<World | undefined> {
  return (await bundle()).worlds.find((w) => w.id === id);
}

export async function getPlayerLocationById(worldId: string, locationId: string) {
  const world = await getPlayerWorldById(worldId);
  if (!world) return null;
  for (const region of world.regions) {
    const loc = region.locations.find((l) => l.id === locationId);
    if (loc) return { world, region, location: loc };
  }
  return null;
}

export async function getPlayerAllLocations(worldId: string) {
  const world = await getPlayerWorldById(worldId);
  if (!world) return [];
  return (world.regions ?? []).flatMap((r) => r.locations.map((l) => ({ ...l, regionName: r.name })));
}

export async function getPlayerQuestById(id: string): Promise<Quest | undefined> {
  return (await bundle()).quests.find((q) => q.id === id);
}

export async function getPlayerQuestsByLocationId(locationId: string): Promise<Quest[]> {
  return (await bundle()).quests.filter((q) => q.locationId === locationId).sort((a, b) => a.order - b.order);
}

export async function getPlayerActivitiesByQuestId(questId: string): Promise<QuestActivity[]> {
  return (await bundle()).activities.filter((a) => a.questId === questId);
}

export async function getPlayerNpcById(id: string): Promise<Npc | undefined> {
  return (await bundle()).npcs.find((n) => n.id === id);
}

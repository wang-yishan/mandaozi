import "server-only";

import { dbWorldContentReader } from "../infrastructure/adapters/db-world-content-reader";
import type { WorldContentReader } from "../ports";
import type { QuestActivity } from "../types/activity";
import type { Npc } from "../types/npc";
import type { Quest } from "../types/quest";
import type { World } from "../types/world";

/**
 * Composition root for world content reads.
 * Default provider: DB-backed published CMS content (global, same for all users).
 * Swap provider in tests or alternate runtimes by calling the same functions with a custom reader.
 */
const defaultContentReader: WorldContentReader = dbWorldContentReader;

export function getWorldContentReader(): WorldContentReader {
  return defaultContentReader;
}

export async function getPlayerWorlds(
  reader: WorldContentReader = defaultContentReader,
): Promise<World[]> {
  return reader.listPublishedWorlds();
}

export async function getPlayerWorldById(
  id: string,
  reader: WorldContentReader = defaultContentReader,
): Promise<World | undefined> {
  return reader.getWorldById(id);
}

export async function getPlayerLocationById(
  worldId: string,
  locationId: string,
  reader: WorldContentReader = defaultContentReader,
) {
  const world = await reader.getWorldById(worldId);
  if (!world) return null;
  for (const region of world.regions) {
    const loc = region.locations.find((l) => l.id === locationId);
    if (loc) return { world, region, location: loc };
  }
  return null;
}

export async function getPlayerAllLocations(
  worldId: string,
  reader: WorldContentReader = defaultContentReader,
) {
  const world = await reader.getWorldById(worldId);
  if (!world) return [];
  return (world.regions ?? []).flatMap((r) =>
    r.locations.map((l) => ({ ...l, regionName: r.name })),
  );
}

export async function getPlayerQuestById(
  id: string,
  reader: WorldContentReader = defaultContentReader,
): Promise<Quest | undefined> {
  return reader.getQuestById(id);
}

export async function getPlayerQuestsByLocationId(
  locationId: string,
  reader: WorldContentReader = defaultContentReader,
): Promise<Quest[]> {
  return reader.getQuestsByLocationId(locationId);
}

export async function getPlayerActivitiesByQuestId(
  questId: string,
  reader: WorldContentReader = defaultContentReader,
): Promise<QuestActivity[]> {
  return reader.getActivitiesByQuestId(questId);
}

export async function getPlayerNpcById(
  id: string,
  reader: WorldContentReader = defaultContentReader,
): Promise<Npc | undefined> {
  return reader.getNpcById(id);
}

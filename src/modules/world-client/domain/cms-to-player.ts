import type { QuestActivity } from "@/modules/world-client/types/activity";
import type { Npc } from "@/modules/world-client/types/npc";
import type { Quest } from "@/modules/world-client/types/quest";
import type {
  Location,
  Region,
  Scenario,
  World,
} from "@/modules/world-client/types/world";
import type { CmsWorldAggregate } from "@/modules/world-management/types/cms";

function toPlayerScenario(
  scenario: CmsWorldAggregate["scenarios"][number],
): Scenario {
  return {
    id: scenario.id,
    locationId: scenario.locationId,
    title: scenario.title,
    narrative: scenario.narrative,
    goal: scenario.goal,
    npcIds: scenario.npcIds ?? [],
    questIds: scenario.questIds ?? [],
  };
}

export function cmsAggregateToPlayerWorld(aggregate: CmsWorldAggregate): World {
  const { world, regions, locations, scenarios, quests } = aggregate;

  const scenariosByLocation = new Map<string, Scenario>();
  for (const s of scenarios)
    scenariosByLocation.set(s.locationId, toPlayerScenario(s));

  const questsByLocation = new Map<string, Quest[]>();
  for (const q of quests) {
    const arr = questsByLocation.get(q.locationId) ?? [];
    arr.push(cmsAggregateToQuest(q));
    questsByLocation.set(q.locationId, arr);
  }

  const sortedLocations = [...locations].sort((a, b) => a.order - b.order);
  const firstLocationId = sortedLocations[0]?.id;

  const locationsByRegion = new Map<string, Location[]>();
  for (const loc of sortedLocations) {
    const scenario = scenariosByLocation.get(loc.id) ?? {
      id: `sc-${loc.id}`,
      locationId: loc.id,
      title: loc.name,
      narrative: loc.description,
      goal: "",
      npcIds: [],
      questIds: [],
    };
    const locQuests = (questsByLocation.get(loc.id) ?? []).sort(
      (a, b) => a.order - b.order,
    );
    const firstQuestId = locQuests[0]?.id;
    const isFirstLocation = loc.id === firstLocationId;
    const playerLocation: Location = {
      id: loc.id,
      worldId: loc.worldId,
      regionId: loc.regionId,
      order: loc.order,
      name: loc.name,
      description: loc.description,
      sceneEmoji: loc.sceneEmoji,
      sceneGradient: loc.sceneGradient,
      status: isFirstLocation ? "available" : "locked",
      scenario,
      quests: locQuests.map((q) => ({
        id: q.id,
        locationId: q.locationId,
        scenarioId: q.scenarioId,
        type: q.type,
        order: q.order,
        title: q.title,
        description: q.description,
        status:
          isFirstLocation && q.id === firstQuestId ? "available" : "locked",
        reward: q.reward,
        objectiveCount: q.objectives.length,
      })),
    };
    const arr = locationsByRegion.get(loc.regionId) ?? [];
    arr.push(playerLocation);
    locationsByRegion.set(loc.regionId, arr);
  }

  const playerRegions: Region[] = [...regions]
    .sort((a, b) => a.order - b.order)
    .map((r) => ({
      id: r.id,
      worldId: r.worldId,
      order: r.order,
      name: r.name,
      description: r.description,
      locations: (locationsByRegion.get(r.id) ?? []).sort(
        (a, b) => a.order - b.order,
      ),
    }));

  return {
    id: world.id,
    slug: world.slug,
    order: world.order,
    name: world.name,
    subtitle: world.subtitle,
    theme: world.theme,
    description: world.description,
    coverGradient: world.coverGradient,
    coverAccent: world.coverAccent,
    icon: world.icon,
    status: world.order === 0 ? "available" : "locked",
    totalExp: world.totalExp,
    unlockRequirements: world.unlockRequirements,
    completionRequirements: world.completionRequirements,
    regions: playerRegions,
  };
}

export function cmsAggregateToQuest(
  q: CmsWorldAggregate["quests"][number],
): Quest {
  return {
    id: q.id,
    worldId: q.worldId,
    locationId: q.locationId,
    scenarioId: q.scenarioId,
    type: q.type,
    order: q.order,
    title: q.title,
    description: q.description,
    story: q.story,
    requirements: q.requirements,
    objectives: q.objectives.map((o) => ({
      id: o.id,
      questId: o.questId,
      text: o.text,
      required: o.required,
      targetActivityId: o.targetActivityId,
    })),
    reward: q.reward,
    status: "locked",
    activityIds: q.activityIds,
  };
}

export function cmsAggregateToActivities(
  aggregate: CmsWorldAggregate,
): QuestActivity[] {
  return aggregate.activities.map((a) => ({ ...a })) as QuestActivity[];
}

export function cmsAggregateToNpcs(aggregate: CmsWorldAggregate): Npc[] {
  return aggregate.npcs.map((n) => ({
    id: n.id,
    name: n.name,
    role: n.role,
    avatar: n.avatar,
    personality: n.personality,
    dialogue: n.dialogue,
  }));
}

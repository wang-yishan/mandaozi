import type { World } from "../types/world";
import {
  SEEDED_WORLD_CONTENT,
  W1_FAMILY_HOUSE_QUEST_SUMMARIES,
  W1_MORNING_COURTYARD_LOCATION,
  W1_VILLAGE_SQUARE_QUEST_SUMMARIES,
} from "./seeded";

export const MOCK_WORLDS: World[] = [
  {
    id: "world-1",
    slug: "the-beginning-village",
    order: 1,
    name: "The Beginning Village",
    subtitle: "World 1 · Beginner",
    theme: "village",
    description:
      "Start your Mandarin journey in a warm village where every greeting opens a new path.",
    coverGradient: "from-[#4f46e5]/20 via-[#818cf8]/10 to-[#f5f7fb]",
    coverAccent: "#4f46e5",
    icon: "🏘️",
    status: "in_progress",
    totalExp: 780,
    unlockRequirements: [],
    completionRequirements: [
      {
        id: "w1-complete-main",
        type: "complete_main_quests",
        worldId: "world-1",
      },
    ],
    regions: [
      {
        id: "region-village-gate",
        worldId: "world-1",
        order: 1,
        name: "Village Gate",
        description:
          "Your first steps into the village. Learn greetings and simple words.",
        locations: [
          {
            id: "loc-tea-house",
            worldId: "world-1",
            regionId: "region-village-gate",
            order: 1,
            name: "Tea House",
            description: "A cozy place where villagers welcome newcomers.",
            sceneEmoji: "🍵",
            sceneGradient: "from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]",
            status: "available",
            scenario: {
              id: "sc-tea-house-arrival",
              locationId: "loc-tea-house",
              title: "Arrival at the Tea House",
              narrative:
                "You arrive at the village tea house after a long journey. Lao Chen, the owner, notices you and offers a warm welcome. This is your chance to learn your first Mandarin greetings.",
              goal: "Greet Lao Chen and complete your first conversation.",
              npcIds: ["npc-lao-chen"],
              questIds: [
                "quest-greet-villager",
                "quest-order-tea",
                "quest-tone-challenge",
              ],
            },
            quests: [
              {
                id: "quest-greet-villager",
                locationId: "loc-tea-house",
                scenarioId: "sc-tea-house-arrival",
                type: "main",
                order: 1,
                title: "Greet the Villager",
                description:
                  "Meet Lao Chen and learn your first Mandarin greetings.",
                status: "available",
                reward: { exp: 120, badge: "First Greeting" },
                objectiveCount: 5,
              },
              {
                id: "quest-order-tea",
                locationId: "loc-tea-house",
                scenarioId: "sc-tea-house-arrival",
                type: "side",
                order: 2,
                title: "Order Tea",
                description:
                  "Practice polite words to order tea from Lao Chen.",
                status: "locked",
                reward: { exp: 80 },
                objectiveCount: 2,
              },
              {
                id: "quest-tone-challenge",
                locationId: "loc-tea-house",
                scenarioId: "sc-tea-house-arrival",
                type: "challenge",
                order: 3,
                title: "Tone Challenge",
                description:
                  "Test your ear with a quick tone recognition challenge.",
                status: "locked",
                reward: { exp: 100, badge: "Sharp Ear" },
                objectiveCount: 1,
              },
            ],
          },
          {
            id: "loc-village-square",
            worldId: "world-1",
            regionId: "region-village-gate",
            order: 2,
            name: "Village Square",
            description: "Meet villagers and practice everyday introductions.",
            sceneEmoji: "🏮",
            sceneGradient: "from-[#f3e8ff]/50 via-[#f5f7fb] to-[#eef2ff]",
            status: "locked",
            scenario: {
              id: "sc-village-square",
              locationId: "loc-village-square",
              title: "Meeting at the Square",
              narrative:
                "The village square is full of life. Mei Lin waits to show you around.",
              goal: "Introduce yourself to villagers.",
              npcIds: ["npc-mei-lin"],
              questIds: ["quest-meet-the-guide", "quest-count-to-three"],
            },
            quests: W1_VILLAGE_SQUARE_QUEST_SUMMARIES,
          },
        ],
      },
      {
        id: "region-family-home",
        worldId: "world-1",
        order: 2,
        name: "Family Home",
        description: "Learn family words and daily routines.",
        locations: [
          {
            id: "loc-family-house",
            worldId: "world-1",
            regionId: "region-family-home",
            order: 1,
            name: "Family House",
            description:
              "A warm home where family members introduce themselves.",
            sceneEmoji: "🏠",
            sceneGradient: "from-[#ecfdf3]/50 via-[#f5f7fb] to-[#fff7ed]",
            status: "locked",
            scenario: {
              id: "sc-family-home",
              locationId: "loc-family-house",
              title: "At Home",
              narrative:
                "A family welcomes you inside. Learn how to talk about people around you.",
              goal: "Learn family words.",
              npcIds: ["npc-grandma-lin"],
              questIds: ["quest-meet-the-family", "quest-family-names"],
            },
            quests: W1_FAMILY_HOUSE_QUEST_SUMMARIES,
          },
          W1_MORNING_COURTYARD_LOCATION,
        ],
      },
    ],
  },
  {
    id: "world-2",
    slug: "the-living-marketplace",
    order: 2,
    name: "The Living Marketplace",
    subtitle: "World 2 · Elementary",
    theme: "market",
    description:
      "Bargain, order food, and navigate a bustling marketplace in Mandarin.",
    coverGradient: "from-[#f59e0b]/15 via-[#fff7ed] to-[#f5f7fb]",
    coverAccent: "#d97706",
    icon: "🏪",
    status: "locked",
    totalExp: 720,
    unlockRequirements: [
      { id: "w2-unlock-w1", type: "complete_world", worldId: "world-1" },
    ],
    completionRequirements: [
      {
        id: "w2-complete-main",
        type: "complete_main_quests",
        worldId: "world-2",
      },
    ],
    regions: SEEDED_WORLD_CONTENT[0].regions,
  },
  {
    id: "world-3",
    slug: "the-knowledge-academy",
    order: 3,
    name: "The Knowledge Academy",
    subtitle: "World 3 · Intermediate",
    theme: "academy",
    description:
      "Study, ask questions, and express ideas in an ancient academy.",
    coverGradient: "from-[#0ea5e9]/15 via-[#f0f9ff] to-[#f5f7fb]",
    coverAccent: "#0284c7",
    icon: "🏛️",
    status: "locked",
    totalExp: 780,
    unlockRequirements: [
      { id: "w3-unlock-w2", type: "complete_world", worldId: "world-2" },
    ],
    completionRequirements: [
      {
        id: "w3-complete-main",
        type: "complete_main_quests",
        worldId: "world-3",
      },
    ],
    regions: SEEDED_WORLD_CONTENT[1].regions,
  },
  {
    id: "world-4",
    slug: "the-great-city",
    order: 4,
    name: "The Great City",
    subtitle: "World 4 · Upper Intermediate",
    theme: "city",
    description:
      "Navigate transport, work, and city life with confident Mandarin.",
    coverGradient: "from-[#10b981]/15 via-[#ecfdf5] to-[#f5f7fb]",
    coverAccent: "#059669",
    icon: "🌆",
    status: "locked",
    totalExp: 850,
    unlockRequirements: [
      { id: "w4-unlock-w3", type: "complete_world", worldId: "world-3" },
    ],
    completionRequirements: [
      {
        id: "w4-complete-main",
        type: "complete_main_quests",
        worldId: "world-4",
      },
    ],
    regions: SEEDED_WORLD_CONTENT[2].regions,
  },
  {
    id: "world-5",
    slug: "beyond-the-horizon",
    order: 5,
    name: "Beyond the Horizon",
    subtitle: "World 5 · Advanced",
    theme: "horizon",
    description:
      "Explore stories, culture, and fluent expression beyond the basics.",
    coverGradient: "from-[#8b5cf6]/15 via-[#f5f3ff] to-[#f5f7fb]",
    coverAccent: "#7c3aed",
    icon: "🌅",
    status: "locked",
    totalExp: 940,
    unlockRequirements: [
      { id: "w5-unlock-w4", type: "complete_world", worldId: "world-4" },
    ],
    completionRequirements: [
      {
        id: "w5-complete-main",
        type: "complete_main_quests",
        worldId: "world-5",
      },
    ],
    regions: SEEDED_WORLD_CONTENT[3].regions,
  },
];

export function getWorldById(id: string) {
  return MOCK_WORLDS.find((w) => w.id === id);
}

export function getLocationById(worldId: string, locationId: string) {
  const world = getWorldById(worldId);
  if (!world) return null;
  for (const region of world.regions) {
    const loc = region.locations.find((l) => l.id === locationId);
    if (loc) return { world, region, location: loc };
  }
  return null;
}

export function getAllLocations(worldId: string) {
  const world = getWorldById(worldId);
  return (world?.regions ?? []).flatMap((r) =>
    r.locations.map((l) => ({ ...l, regionName: r.name })),
  );
}

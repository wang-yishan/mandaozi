import type { Quest } from "../types/quest";
import { SEEDED_QUESTS, W1_EXTRA_QUESTS } from "./seeded";

const BASE_QUESTS: Quest[] = [
  {
    id: "quest-greet-villager",
    worldId: "world-1",
    locationId: "loc-tea-house",
    scenarioId: "sc-tea-house-arrival",
    type: "main",
    order: 1,
    title: "Greet the Villager",
    description: "Meet Lao Chen and learn your first Mandarin greetings.",
    story:
      "At the village gate tea house, Lao Chen welcomes you. Complete his greeting challenge to earn his trust and unlock the next path.",
    requirements: [],
    objectives: [
      {
        id: "obj-recognize-hanzi",
        questId: "quest-greet-villager",
        text: "Recognize the greeting Hanzi",
        required: true,
        targetActivityId: "act-hanzi-nihao",
      },
      {
        id: "obj-match-vocab",
        questId: "quest-greet-villager",
        text: "Match greeting vocabulary",
        required: true,
        targetActivityId: "act-vocab-match",
      },
      {
        id: "obj-listen-greeting",
        questId: "quest-greet-villager",
        text: "Understand a spoken greeting",
        required: true,
        targetActivityId: "act-listening-nihao",
      },
      {
        id: "obj-arrange-sentence",
        questId: "quest-greet-villager",
        text: "Arrange a simple sentence",
        required: true,
        targetActivityId: "act-sentence-arrange",
      },
      {
        id: "obj-dialogue-reply",
        questId: "quest-greet-villager",
        text: "Reply in a dialogue",
        required: true,
        targetActivityId: "act-dialogue-practice",
      },
    ],
    reward: {
      exp: 120,
      badge: "First Greeting",
      unlocks: ["loc-village-square"],
    },
    status: "available",
    activityIds: [
      "act-hanzi-nihao",
      "act-vocab-match",
      "act-listening-nihao",
      "act-sentence-arrange",
      "act-dialogue-practice",
    ],
  },
  {
    id: "quest-order-tea",
    worldId: "world-1",
    locationId: "loc-tea-house",
    scenarioId: "sc-tea-house-arrival",
    type: "side",
    order: 2,
    title: "Order Tea",
    description: "Practice polite words to order tea from Lao Chen.",
    story: "Lao Chen offers you tea. Learn how to ask politely.",
    requirements: [
      { id: "req-greet", text: "Complete “Greet the Villager”", met: false },
    ],
    objectives: [
      {
        id: "obj-tea-vocab",
        questId: "quest-order-tea",
        text: "Learn tea-related words",
        required: true,
        targetActivityId: "act-tea-vocab",
      },
      {
        id: "obj-tea-dialogue",
        questId: "quest-order-tea",
        text: "Complete a tea-order dialogue",
        required: true,
        targetActivityId: "act-tea-dialogue",
      },
      {
        id: "obj-tea-order",
        questId: "quest-order-tea",
        text: "Build a polite tea order",
        required: true,
        targetActivityId: "act-tea-order",
      },
    ],
    reward: { exp: 80, unlocks: [] },
    status: "locked",
    activityIds: ["act-tea-vocab", "act-tea-dialogue", "act-tea-order"],
  },
  {
    id: "quest-tone-challenge",
    worldId: "world-1",
    locationId: "loc-tea-house",
    scenarioId: "sc-tea-house-arrival",
    type: "challenge",
    order: 3,
    title: "Tone Challenge",
    description: "Test your ear with a quick tone recognition challenge.",
    story: "Lao Chen challenges you to hear the difference between tones.",
    requirements: [
      {
        id: "req-greet-tone",
        text: "Complete “Greet the Villager”",
        met: false,
      },
    ],
    objectives: [
      {
        id: "obj-tone-1",
        questId: "quest-tone-challenge",
        text: "Identify the correct tone",
        required: true,
        targetActivityId: "act-tone-listen",
      },
      {
        id: "obj-tone-2",
        questId: "quest-tone-challenge",
        text: "Match the tone to the right word",
        required: true,
        targetActivityId: "act-tone-match",
      },
      {
        id: "obj-tone-3",
        questId: "quest-tone-challenge",
        text: "Pick the correct pinyin tone",
        required: true,
        targetActivityId: "act-tone-pick",
      },
    ],
    reward: { exp: 100, badge: "Sharp Ear" },
    status: "locked",
    activityIds: ["act-tone-listen", "act-tone-match", "act-tone-pick"],
  },
];

export const MOCK_QUESTS: Quest[] = [
  ...BASE_QUESTS,
  ...W1_EXTRA_QUESTS,
  ...SEEDED_QUESTS,
];

export function getQuestById(id: string) {
  return MOCK_QUESTS.find((q) => q.id === id);
}

export function getQuestsByLocationId(locationId: string) {
  return MOCK_QUESTS.filter((q) => q.locationId === locationId).sort(
    (a, b) => a.order - b.order,
  );
}

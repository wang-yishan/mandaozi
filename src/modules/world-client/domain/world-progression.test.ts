import { describe, expect, it } from "bun:test";
import { EMPTY_WORLD_PROGRESS } from "../types/progress";
import type { World } from "../types/world";
import { normalizeWorldProgress } from "./world-progression";

function makeWorld(overrides: Partial<World> = {}): World {
  return {
    id: "world-1",
    slug: "world-1",
    order: 1,
    name: "World 1",
    subtitle: "World 1",
    theme: "test",
    description: "test",
    coverGradient: "from-[#000] to-[#fff]",
    coverAccent: "#000",
    icon: "dYO?",
    status: "available",
    totalExp: 100,
    unlockRequirements: [],
    completionRequirements: [
      { id: "w1-main", type: "complete_main_quests", worldId: "world-1" },
    ],
    regions: [
      {
        id: "r1",
        worldId: "world-1",
        order: 1,
        name: "Region 1",
        description: "",
        locations: [
          {
            id: "l1",
            worldId: "world-1",
            regionId: "r1",
            order: 1,
            name: "Loc 1",
            description: "",
            sceneEmoji: "A",
            sceneGradient: "",
            status: "locked",
            scenario: {
              id: "s1",
              locationId: "l1",
              title: "S1",
              narrative: "",
              goal: "",
              npcIds: [],
              questIds: ["q1", "q2"],
            },
            quests: [
              {
                id: "q1",
                locationId: "l1",
                scenarioId: "s1",
                type: "main",
                order: 1,
                title: "Q1",
                description: "",
                status: "locked",
                reward: { exp: 10 },
                objectiveCount: 1,
              },
              {
                id: "q2",
                locationId: "l1",
                scenarioId: "s1",
                type: "side",
                order: 2,
                title: "Q2",
                description: "",
                status: "locked",
                reward: { exp: 10 },
                objectiveCount: 1,
              },
            ],
          },
          {
            id: "l2",
            worldId: "world-1",
            regionId: "r1",
            order: 2,
            name: "Loc 2",
            description: "",
            sceneEmoji: "B",
            sceneGradient: "",
            status: "locked",
            scenario: {
              id: "s2",
              locationId: "l2",
              title: "S2",
              narrative: "",
              goal: "",
              npcIds: [],
              questIds: ["q3"],
            },
            quests: [
              {
                id: "q3",
                locationId: "l2",
                scenarioId: "s2",
                type: "main",
                order: 1,
                title: "Q3",
                description: "",
                status: "locked",
                reward: { exp: 10 },
                objectiveCount: 1,
              },
            ],
          },
        ],
      },
    ],
    ...overrides,
  };
}

describe("normalizeWorldProgress", () => {
  it("unlocks first location and first main quest for an unlocked world (fresh progress); side quests are available but optional", () => {
    const world = makeWorld();
    const out = normalizeWorldProgress(EMPTY_WORLD_PROGRESS, [world]);
    expect(out.worlds["world-1"]).toBe("available");
    expect(out.locations["l1"]).toBe("available");
    expect(out.locations["l2"] ?? "locked").toBe("locked");
    expect(out.quests["q1"]).toBe("available"); // main
    expect(out.quests["q2"]).toBe("available"); // side quest available but does not gate progression
    expect(out.quests["q3"] ?? "locked").toBe("locked");
  });

  it("completes location and unlocks next location when all MAIN quests are completed (side quests not required)", () => {
    const world = makeWorld();
    const out = normalizeWorldProgress(
      { ...EMPTY_WORLD_PROGRESS, quests: { q1: "completed" } }, // only main quest completed; q2 side not completed
      [world],
    );
    expect(out.locations["l1"]).toBe("completed");
    expect(out.locations["l2"]).toBe("available");
    expect(out.quests["q2"]).toBe("available"); // side still optional/available
    expect(out.quests["q3"]).toBe("available");
  });

  it("does not unlock next location while a main quest is still incomplete (even if side quest is completed)", () => {
    const world = makeWorld();
    const out = normalizeWorldProgress(
      {
        ...EMPTY_WORLD_PROGRESS,
        quests: { q2: "completed" }, // side completed, main not completed
      },
      [world],
    );
    expect(out.locations["l1"]).toBe("available");
    expect(out.locations["l2"] ?? "locked").toBe("locked");
    expect(out.quests["q1"]).toBe("available");
  });

  it("does not promote anything inside a locked world", () => {
    const world2: World = {
      ...makeWorld(),
      id: "world-2",
      slug: "world-2",
      order: 2,
      status: "locked",
      unlockRequirements: [
        { id: "u", type: "complete_world", worldId: "world-1" },
      ],
      completionRequirements: [
        { id: "c", type: "complete_main_quests", worldId: "world-2" },
      ],
      regions: [
        {
          ...(makeWorld().regions[0] as any),
          id: "r2",
          worldId: "world-2",
          locations: [
            {
              ...makeWorld().regions[0].locations[0],
              id: "l2-1",
              worldId: "world-2",
              regionId: "r2",
              scenario: {
                ...makeWorld().regions[0].locations[0].scenario,
                id: "s2-1",
                locationId: "l2-1",
                questIds: ["q2-1"],
              },
              quests: [
                {
                  ...makeWorld().regions[0].locations[0].quests[0],
                  id: "q2-1",
                  locationId: "l2-1",
                  scenarioId: "s2-1",
                },
              ],
            },
          ],
        },
      ],
    };
    const w1 = makeWorld();
    const out = normalizeWorldProgress(EMPTY_WORLD_PROGRESS, [w1, world2]);
    expect(out.worlds["world-2"]).toBe("locked");
    expect(out.locations["l2-1"]).toBeUndefined();
    expect(out.quests["q2-1"]).toBeUndefined();
  });
});

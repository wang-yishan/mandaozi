import { describe, expect, it } from "bun:test";
import { EMPTY_WORLD_PROGRESS } from "../types/progress";
import type { World } from "../types/world";
import { recordWorldEvent } from "./record-world-event";

const world: World = {
  id: "w1",
  slug: "w1",
  order: 0,
  name: "World 1",
  subtitle: "",
  theme: "",
  description: "",
  coverGradient: "",
  coverAccent: "#000",
  icon: "x",
  status: "available",
  totalExp: 100,
  unlockRequirements: [],
  completionRequirements: [],
  regions: [],
};

describe("recordWorldEvent", () => {
  it("rejects events for locked worlds", async () => {
    const locked: World = {
      ...world,
      status: "locked",
      unlockRequirements: [{ id: "r1", type: "complete_world", worldId: "w0" }],
    };
    const result = await recordWorldEvent(
      { userId: "u1", worldId: "w1", eventType: "quest_completed" },
      {
        content: {
          async listPublishedWorlds() {
            return [locked];
          },
          async getWorldById() {
            return locked;
          },
          async getQuestById() {
            return undefined;
          },
          async getQuestsByLocationId() {
            return [];
          },
          async getActivitiesByQuestId() {
            return [];
          },
          async getNpcById() {
            return undefined;
          },
        },
        progressStore: {
          async getProgress() {
            return EMPTY_WORLD_PROGRESS;
          },
          async hasEvent() {
            return false;
          },
          async recordEvent() {
            // no-op
          },
        },
        createEventId: () => "evt_1",
      },
    );
    expect(result).toEqual({ ok: false, reason: "world-locked" });
  });

  it("records a valid world event", async () => {
    const calls: unknown[] = [];
    const result = await recordWorldEvent(
      { userId: "u1", worldId: "w1", eventType: "world_completed", exp: 10 },
      {
        content: {
          async listPublishedWorlds() {
            return [world];
          },
          async getWorldById() {
            return world;
          },
          async getQuestById() {
            return undefined;
          },
          async getQuestsByLocationId() {
            return [];
          },
          async getActivitiesByQuestId() {
            return [];
          },
          async getNpcById() {
            return undefined;
          },
        },
        progressStore: {
          async getProgress() {
            return EMPTY_WORLD_PROGRESS;
          },
          async hasEvent() {
            return false;
          },
          async recordEvent(input) {
            calls.push(input);
          },
        },
        createEventId: () => "evt_1",
      },
    );
    expect(result).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
  });
});

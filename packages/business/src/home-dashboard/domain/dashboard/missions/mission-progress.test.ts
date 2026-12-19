import { describe, expect, it } from "bun:test";

import type { DailyMission } from "../../../types/dashboard";
import {
  applyMissionCompletionOverrides,
  countCompletedMissions,
  toggleMissionOverride,
} from "./mission-progress";

const items: DailyMission[] = [
  { id: "a", category: "learn", title: "A", xpReward: 10, estimatedMinutes: 5, completed: false, href: "/a" },
  { id: "b", category: "review", title: "B", xpReward: 10, estimatedMinutes: 5, completed: true, href: "/b" },
];

describe("mission progress (pure)", () => {
  it("applies overrides", () => {
    const result = applyMissionCompletionOverrides(items, { a: true, b: false });
    expect(result.map((m) => m.completed)).toEqual([true, false]);
  });

  it("toggles override from source state", () => {
    const next = toggleMissionOverride(items, {}, "a");
    expect(next).toEqual({ a: true });
    const next2 = toggleMissionOverride(items, next, "a");
    expect(next2).toEqual({ a: false });
  });

  it("counts completed", () => {
    expect(countCompletedMissions(items)).toBe(1);
  });
});

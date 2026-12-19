import { describe, expect, it } from "bun:test";

import { buildHomeDashboard } from "./build-home-dashboard";

describe("buildHomeDashboard", () => {
  it("builds dashboard sections from source", () => {
    const result = buildHomeDashboard({
      xp: 120,
      streakDays: 3,
      accuracy: 80,
      wordsMastered: 12,
      lessonsCompleted: 2,
      tasksDone: [],
      completedLessons: [],
      level: "beginner",
      goal: "daily",
    });

    expect(result.profile.streakDays).toBe(3);
    expect(result.recommendation.href).toBeTruthy();
    expect(result.roadmap.nodes.length).toBeGreaterThan(0);
    expect(result.missions.total).toBe(result.missions.items.length);
    expect(result.mastery.length).toBeGreaterThan(0);
    expect(result.discover.length).toBeGreaterThan(0);
  });
});

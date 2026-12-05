import { afterEach, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { eq } from "drizzle-orm";
import * as schema from "../schema";
import { seedWorlds } from "./worlds.seed";

function createTestDb() {
  const dir = mkdtempSync(join(tmpdir(), "mandaozi-world-seed-"));
  const sqlite = new Database(join(dir, "test.db"));
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "src/db/migrations" });
  return { db, sqlite, dir };
}

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) {
    const dir = dirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

const EXPECTED = {
  worlds: 5,
  regions: 10,
  locations: 20,
  scenarios: 20,
  npcs: 20,
  dialogues: 20,
  quests: 41,
  objectives: 125,
  activities: 125,
} as const;

describe("seedWorlds", () => {
  it("seeds complete global world content idempotently and restores mutated rows", async () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const { db } = t;
    try {

    const first = await seedWorlds(db as any);
    expect(first).toEqual(EXPECTED);

    const worlds = db.select().from(schema.cmsWorlds).all();
    const regions = db.select().from(schema.cmsWorldRegions).all();
    const locations = db.select().from(schema.cmsWorldLocations).all();
    const scenarios = db.select().from(schema.cmsWorldScenarios).all();
    const npcs = db.select().from(schema.cmsWorldNpcs).all();
    const dialogues = db.select().from(schema.cmsWorldDialogues).all();
    const quests = db.select().from(schema.cmsWorldQuests).all();
    const objectives = db.select().from(schema.cmsWorldObjectives).all();
    const activities = db.select().from(schema.cmsWorldActivities).all();

    expect(worlds).toHaveLength(EXPECTED.worlds);
    expect(regions).toHaveLength(EXPECTED.regions);
    expect(locations).toHaveLength(EXPECTED.locations);
    expect(scenarios).toHaveLength(EXPECTED.scenarios);
    expect(npcs).toHaveLength(EXPECTED.npcs);
    expect(dialogues).toHaveLength(EXPECTED.dialogues);
    expect(quests).toHaveLength(EXPECTED.quests);
    expect(objectives).toHaveLength(EXPECTED.objectives);
    expect(activities).toHaveLength(EXPECTED.activities);

    // All content published
    expect(worlds.every((w) => w.contentStatus === "published")).toBe(true);
    expect(quests.every((q) => q.contentStatus === "published")).toBe(true);

    // No player progress seeded (global content only).
    // cms_world_player_events is per-user; seed never writes to it.
    // Assert empty only if the table exists in migrations.
    const hasPlayerEvents = (t.sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='cms_world_player_events'")
      .get() as { name?: string } | undefined)?.name;
    if (hasPlayerEvents) {
      const events = db.select().from(schema.cmsWorldPlayerEvents).all();
      expect(events).toHaveLength(0);
    }

    // Global content has no userId columns (structural sanity)
    expect(worlds.every((w) => (w as any).userId === undefined)).toBe(true);

    // Integrity: references resolve
    const worldIds = new Set(worlds.map((w) => w.id));
    const regionIds = new Set(regions.map((r) => r.id));
    const locationIds = new Set(locations.map((l) => l.id));
    const scenarioIds = new Set(scenarios.map((s) => s.id));
    const npcIds = new Set(npcs.map((n) => n.id));
    const questIds = new Set(quests.map((q) => q.id));
    const objectiveIds = new Set(objectives.map((o) => o.id));
    const activityIds = new Set(activities.map((a) => a.id));

    for (const r of regions) expect(worldIds.has(r.worldId)).toBe(true);
    for (const l of locations) {
      expect(worldIds.has(l.worldId)).toBe(true);
      expect(regionIds.has(l.regionId)).toBe(true);
    }
    for (const s of scenarios) {
      expect(worldIds.has(s.worldId)).toBe(true);
      expect(locationIds.has(s.locationId)).toBe(true);
      const sNpcIds = JSON.parse(s.npcIdsJson) as string[];
      const sQuestIds = JSON.parse(s.questIdsJson) as string[];
      expect(sNpcIds.length).toBeGreaterThan(0);
      expect(sQuestIds.length).toBeGreaterThan(0);
      for (const id of sNpcIds) expect(npcIds.has(id)).toBe(true);
      for (const id of sQuestIds) expect(questIds.has(id)).toBe(true);
    }
    for (const n of npcs) expect(worldIds.has(n.worldId)).toBe(true);
    for (const d of dialogues) {
      expect(worldIds.has(d.worldId)).toBe(true);
      expect(npcIds.has(d.npcId)).toBe(true);
      if (d.scenarioId) expect(scenarioIds.has(d.scenarioId)).toBe(true);
    }
    for (const q of quests) {
      expect(worldIds.has(q.worldId)).toBe(true);
      expect(locationIds.has(q.locationId)).toBe(true);
      expect(scenarioIds.has(q.scenarioId)).toBe(true);
      const actIds = JSON.parse(q.activityIdsJson) as string[];
      expect(actIds.length).toBeGreaterThanOrEqual(3);
      if (q.type === "challenge") expect(q.challengeConfigJson).toBeTruthy();
    }
    for (const o of objectives) {
      expect(worldIds.has(o.worldId)).toBe(true);
      expect(questIds.has(o.questId)).toBe(true);
      if (o.targetActivityId) expect(activityIds.has(o.targetActivityId)).toBe(true);
    }
    for (const a of activities) {
      expect(worldIds.has(a.worldId)).toBe(true);
      expect(questIds.has(a.questId)).toBe(true);
      expect(objectiveIds.has(a.objectiveId)).toBe(true);
      expect(a.payloadJson).toBeTruthy();
      JSON.parse(a.payloadJson); // valid JSON
    }

    // Every location has a scenario and at least one quest
    for (const loc of locations) {
      expect(scenarios.some((s) => s.locationId === loc.id)).toBe(true);
      expect(quests.some((q) => q.locationId === loc.id)).toBe(true);
    }

    // totalExp matches sum of quest rewards per world
    for (const w of worlds) {
      const sum = quests
        .filter((q) => q.worldId === w.id)
        .reduce((s, q) => s + ((JSON.parse(q.rewardJson) as { exp?: number }).exp ?? 0), 0);
      expect(w.totalExp).toBe(sum);
    }

    // Mutate a seeded row, then re-seed: row restored (D2 source of truth)
    await db
      .update(schema.cmsWorlds)
      .set({ name: "MUTATED", updatedAt: new Date(0) })
      .where(eq(schema.cmsWorlds.id, "world-1"))
      .run();
    const mutated = db.select().from(schema.cmsWorlds).where(eq(schema.cmsWorlds.id, "world-1")).get();
    expect(mutated?.name).toBe("MUTATED");

    const second = await seedWorlds(db as any);
    expect(second).toEqual(EXPECTED);

    const restored = db.select().from(schema.cmsWorlds).where(eq(schema.cmsWorlds.id, "world-1")).get();
    expect(restored?.name).toBe("The Beginning Village");
    // createdAt preserved (not reset to second seed time)
    const firstWorld = worlds.find((w) => w.id === "world-1")!;
    expect(restored?.createdAt?.getTime()).toBe(firstWorld.createdAt.getTime());

    // Row counts stable after re-seed
    expect(db.select().from(schema.cmsWorlds).all()).toHaveLength(EXPECTED.worlds);
    expect(db.select().from(schema.cmsWorldQuests).all()).toHaveLength(EXPECTED.quests);
    expect(db.select().from(schema.cmsWorldActivities).all()).toHaveLength(EXPECTED.activities);
    if (hasPlayerEvents) {
      expect(db.select().from(schema.cmsWorldPlayerEvents).all()).toHaveLength(0);
    }

    } finally {
      t.sqlite.close();
    }
  }, 120000);
});

import { afterEach, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../schema";
import { backfillLegacyWorldCms } from "./legacy-world-cms-backfill";

function createTestDb() {
  const dir = mkdtempSync(join(tmpdir(), "mandaozi-world-cms-backfill-"));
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

describe("legacy world CMS backfill", () => {
  it("backfills mock world content into CMS tables idempotently", async () => {
    const t = createTestDb();
    dirs.push(t.dir);
    const { db } = t;

    const first = await backfillLegacyWorldCms(db as any);
    expect(first.worlds).toBeGreaterThan(0);
    expect(first.regions).toBeGreaterThan(0);
    expect(first.locations).toBeGreaterThan(0);
    expect(first.scenarios).toBeGreaterThan(0);
    expect(first.quests).toBeGreaterThan(0);
    expect(first.activities).toBeGreaterThan(0);

    const worlds = db.select().from(schema.cmsWorlds).all();
    expect(worlds.length).toBe(first.worlds);
    expect(worlds.every((w) => w.contentStatus === "published")).toBe(true);

    const quests = db.select().from(schema.cmsWorldQuests).all();
    expect(quests.length).toBe(first.quests);

    const activities = db.select().from(schema.cmsWorldActivities).all();
    expect(activities.length).toBe(first.activities);

    const second = await backfillLegacyWorldCms(db as any);
    expect(second.worlds).toBe(0);
    expect(second.quests).toBe(0);
    expect(second.activities).toBe(0);

    const worldsAfter = db.select().from(schema.cmsWorlds).all();
    expect(worldsAfter.length).toBe(worlds.length);

    t.sqlite.close();
  });
});

import type { Db } from "../index";
import { seedWorlds } from "../seed/worlds.seed";

export async function backfillLegacyWorldCms(database: Db) {
  return seedWorlds(database);
}

import { db } from "../index";
import { runLegacyRoadmapBackfill } from "./legacy-roadmap-backfill";
import { backfillLegacyWorldCms } from "./legacy-world-cms-backfill";

const roadmap = runLegacyRoadmapBackfill(db);
const worldCms = await backfillLegacyWorldCms(db);
console.log(JSON.stringify({ roadmap, worldCms }, null, 2));

import { WORLD2 } from "./world-2";
import { WORLD3 } from "./world-3";
import { WORLD4 } from "./world-4";
import { WORLD5 } from "./world-5";

export {
  W1_EXTRA_ACTIVITIES,
  W1_EXTRA_NPCS,
  W1_EXTRA_QUESTS,
  W1_FAMILY_HOUSE_QUEST_SUMMARIES,
  W1_MORNING_COURTYARD_LOCATION,
  W1_VILLAGE_SQUARE_QUEST_SUMMARIES,
} from "./world-1";
export { WORLD2, WORLD3, WORLD4, WORLD5 };

export const SEEDED_WORLD_CONTENT = [WORLD2, WORLD3, WORLD4, WORLD5];

export const SEEDED_REGIONS = SEEDED_WORLD_CONTENT.flatMap((w) => w.regions);
export const SEEDED_NPCS = SEEDED_WORLD_CONTENT.flatMap((w) => w.npcs);
export const SEEDED_QUESTS = SEEDED_WORLD_CONTENT.flatMap((w) => w.quests);
export const SEEDED_ACTIVITIES = SEEDED_WORLD_CONTENT.flatMap(
  (w) => w.activities,
);

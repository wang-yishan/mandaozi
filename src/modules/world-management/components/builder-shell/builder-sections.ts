export const WORLD_BUILDER_SECTIONS = [
  { slug: "", label: "Overview" },
  { slug: "settings", label: "General Settings" },
  { slug: "map", label: "Map & Regions" },
  { slug: "locations", label: "Locations" },
  { slug: "scenarios", label: "Scenarios" },
  { slug: "characters", label: "Characters & Dialogues" },
  { slug: "quests", label: "Quests" },
  { slug: "activities", label: "Activities" },
  { slug: "rewards", label: "Rewards & Unlocks" },
  { slug: "preview", label: "Preview" },
  { slug: "progress", label: "User Progress" },
  { slug: "analytics", label: "Analytics" },
] as const;

export type WorldBuilderSectionSlug =
  (typeof WORLD_BUILDER_SECTIONS)[number]["slug"];

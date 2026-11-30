import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const cmsWorlds = sqliteTable(
  "cms_worlds",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    order: integer("order").notNull().default(0),
    name: text("name").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    theme: text("theme").notNull().default("default"),
    description: text("description").notNull().default(""),
    coverGradient: text("cover_gradient")
      .notNull()
      .default("from-[#4f46e5]/20 to-[#f5f7fb]"),
    coverAccent: text("cover_accent").notNull().default("#4f46e5"),
    icon: text("icon").notNull().default("🌍"),
    mapImageUrl: text("map_image_url"),
    totalExp: integer("total_exp").notNull().default(0),
    unlockRequirementsJson: text("unlock_requirements_json")
      .notNull()
      .default("[]"),
    completionRequirementsJson: text("completion_requirements_json")
      .notNull()
      .default("[]"),
    contentStatus: text("content_status").notNull().default("draft"),
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    createdBy: text("created_by"),
    updatedBy: text("updated_by"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_worlds_status_idx").on(t.contentStatus),
    index("cms_worlds_order_idx").on(t.order),
  ],
);

export const cmsWorldRegions = sqliteTable(
  "cms_world_regions",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    mapX: real("map_x"),
    mapY: real("map_y"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("cms_world_regions_world_idx").on(t.worldId)],
);

export const cmsWorldLocations = sqliteTable(
  "cms_world_locations",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    regionId: text("region_id")
      .notNull()
      .references(() => cmsWorldRegions.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    sceneEmoji: text("scene_emoji").notNull().default("📍"),
    sceneGradient: text("scene_gradient")
      .notNull()
      .default("from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]"),
    backgroundImageUrl: text("background_image_url"),
    mapX: real("map_x"),
    mapY: real("map_y"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_locations_world_idx").on(t.worldId),
    index("cms_world_locations_region_idx").on(t.regionId),
  ],
);

export const cmsWorldScenarios = sqliteTable(
  "cms_world_scenarios",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    locationId: text("location_id")
      .notNull()
      .references(() => cmsWorldLocations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    narrative: text("narrative").notNull().default(""),
    goal: text("goal").notNull().default(""),
    npcIdsJson: text("npc_ids_json").notNull().default("[]"),
    questIdsJson: text("quest_ids_json").notNull().default("[]"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_scenarios_world_idx").on(t.worldId),
    index("cms_world_scenarios_location_idx").on(t.locationId),
  ],
);

export const cmsWorldNpcs = sqliteTable(
  "cms_world_npcs",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role").notNull().default(""),
    avatar: text("avatar").notNull().default("🙂"),
    personality: text("personality").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("cms_world_npcs_world_idx").on(t.worldId)],
);

export const cmsWorldDialogues = sqliteTable(
  "cms_world_dialogues",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    npcId: text("npc_id")
      .notNull()
      .references(() => cmsWorldNpcs.id, { onDelete: "cascade" }),
    scenarioId: text("scenario_id").references(() => cmsWorldScenarios.id, {
      onDelete: "set null",
    }),
    linesJson: text("lines_json").notNull().default("[]"),
    responsesJson: text("responses_json").notNull().default("[]"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_dialogues_world_idx").on(t.worldId),
    index("cms_world_dialogues_npc_idx").on(t.npcId),
  ],
);

export const cmsWorldQuests = sqliteTable(
  "cms_world_quests",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    locationId: text("location_id")
      .notNull()
      .references(() => cmsWorldLocations.id, { onDelete: "cascade" }),
    scenarioId: text("scenario_id")
      .notNull()
      .references(() => cmsWorldScenarios.id, { onDelete: "cascade" }),
    type: text("type").notNull().default("main"),
    order: integer("order").notNull().default(0),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    story: text("story").notNull().default(""),
    requirementsJson: text("requirements_json").notNull().default("[]"),
    rewardJson: text("reward_json").notNull().default('{"exp":0}'),
    activityIdsJson: text("activity_ids_json").notNull().default("[]"),
    challengeConfigJson: text("challenge_config_json"),
    contentStatus: text("content_status").notNull().default("draft"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_quests_world_idx").on(t.worldId),
    index("cms_world_quests_location_idx").on(t.locationId),
    index("cms_world_quests_scenario_idx").on(t.scenarioId),
  ],
);

export const cmsWorldObjectives = sqliteTable(
  "cms_world_objectives",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    questId: text("quest_id")
      .notNull()
      .references(() => cmsWorldQuests.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
    text: text("text").notNull(),
    required: integer("required", { mode: "boolean" }).notNull().default(true),
    targetActivityId: text("target_activity_id"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_objectives_world_idx").on(t.worldId),
    index("cms_world_objectives_quest_idx").on(t.questId),
  ],
);

export const cmsWorldActivities = sqliteTable(
  "cms_world_activities",
  {
    id: text("id").primaryKey(),
    worldId: text("world_id")
      .notNull()
      .references(() => cmsWorlds.id, { onDelete: "cascade" }),
    questId: text("quest_id")
      .notNull()
      .references(() => cmsWorldQuests.id, { onDelete: "cascade" }),
    objectiveId: text("objective_id")
      .notNull()
      .references(() => cmsWorldObjectives.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    prompt: text("prompt").notNull(),
    xp: integer("xp").notNull().default(0),
    payloadJson: text("payload_json").notNull().default("{}"),
    feedbackCorrect: text("feedback_correct").notNull().default("Correct!"),
    feedbackWrong: text("feedback_wrong").notNull().default("Try again."),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_activities_world_idx").on(t.worldId),
    index("cms_world_activities_quest_idx").on(t.questId),
    index("cms_world_activities_objective_idx").on(t.objectiveId),
  ],
);


export const cmsWorldPlayerEvents = sqliteTable(
  "cms_world_player_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    worldId: text("world_id").notNull(),
    locationId: text("location_id"),
    questId: text("quest_id"),
    activityId: text("activity_id"),
    eventType: text("event_type").notNull(), // quest_started|quest_completed|activity_completed|world_completed
    score: integer("score"),
    exp: integer("exp").default(0).notNull(),
    payloadJson: text("payload_json").default("{}").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [
    index("cms_world_player_events_world_idx").on(t.worldId),
    index("cms_world_player_events_user_idx").on(t.userId),
    index("cms_world_player_events_quest_idx").on(t.questId),
    index("cms_world_player_events_type_idx").on(t.eventType),
  ],
);

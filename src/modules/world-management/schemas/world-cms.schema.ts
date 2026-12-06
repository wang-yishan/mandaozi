import { z } from "zod";

export const contentStatusSchema = z.enum([
  "draft",
  "preview",
  "published",
  "archived",
]);

export const worldRewardSchema = z.object({
  exp: z.number().int().min(0),
  badge: z.string().trim().min(1).optional(),
  unlocks: z.array(z.string().trim().min(1)).optional(),
});

export const worldRequirementSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().trim().min(1),
    type: z.literal("complete_world"),
    worldId: z.string().trim().min(1),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal("complete_main_quests"),
    worldId: z.string().trim().min(1),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal("complete_locations"),
    worldId: z.string().trim().min(1),
    locationIds: z.array(z.string().trim().min(1)).optional(),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal("reach_exp"),
    worldId: z.string().trim().min(1),
    exp: z.number().int().min(0),
  }),
]);

export const worldGeneralSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case"),
  order: z.number().int().min(0),
  subtitle: z.string().trim().min(1, "Subtitle is required"),
  theme: z.string().trim().min(1, "Theme is required"),
  description: z.string().trim().min(1, "Description is required"),
  coverGradient: z
    .string()
    .trim()
    .min(1)
    .default("from-[#4f46e5]/20 to-[#f5f7fb]"),
  coverAccent: z.string().trim().min(1).default("#4f46e5"),
  icon: z.string().trim().min(1).default("🌍"),
  mapImageUrl: z.string().trim().url().nullable().optional(),
  totalExp: z.number().int().min(0).default(0),
  unlockRequirements: z.array(worldRequirementSchema).default([]),
  completionRequirements: z.array(worldRequirementSchema).default([]),
});

export const regionSchema = z.object({
  name: z.string().trim().min(1, "Region name is required"),
  description: z.string().trim().default(""),
  order: z.number().int().min(0),
  mapX: z.number().nullable().optional(),
  mapY: z.number().nullable().optional(),
});

export const locationSchema = z.object({
  regionId: z.string().trim().min(1, "Region is required"),
  name: z.string().trim().min(1, "Location name is required"),
  description: z.string().trim().default(""),
  order: z.number().int().min(0),
  sceneEmoji: z.string().trim().min(1).default("📍"),
  sceneGradient: z
    .string()
    .trim()
    .min(1)
    .default("from-[#eef2ff] via-[#f5f7fb] to-[#fff7ed]"),
  backgroundImageUrl: z.string().trim().url().nullable().optional(),
  mapX: z.number().nullable().optional(),
  mapY: z.number().nullable().optional(),
});

export const scenarioSchema = z.object({
  locationId: z.string().trim().min(1, "Location is required"),
  title: z.string().trim().min(1, "Title is required"),
  narrative: z.string().trim().default(""),
  goal: z.string().trim().default(""),
  npcIds: z.array(z.string().trim().min(1)).default([]),
  questIds: z.array(z.string().trim().min(1)).default([]),
});

export const dialogueLineSchema = z.object({
  id: z.string().trim().min(1),
  speaker: z.enum(["npc", "narrator"]),
  text: z.string().trim().min(1),
  hanzi: z.string().trim().optional(),
  pinyin: z.string().trim().optional(),
  translation: z.string().trim().optional(),
  audioText: z.string().trim().optional(),
});

export const dialogueResponseSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1),
  hanzi: z.string().trim().optional(),
  pinyin: z.string().trim().optional(),
  feedback: z.string().trim().min(1),
  isRecommended: z.boolean().optional(),
});

export const dialogueSchema = z.object({
  id: z.string().trim().min(1),
  npcId: z.string().trim().min(1),
  scenarioId: z.string().trim().nullable().optional(),
  lines: z.array(dialogueLineSchema).default([]),
  responses: z.array(dialogueResponseSchema).default([]),
});

export const npcSchema = z.object({
  name: z.string().trim().min(1, "NPC name is required"),
  role: z.string().trim().default(""),
  avatar: z.string().trim().min(1).default("🙂"),
  personality: z.string().trim().default(""),
  dialogue: dialogueSchema,
});

export const questRequirementSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().default(""),
  met: z.boolean().default(false),
  targetId: z.string().trim().optional().default(""),
  mode: z.enum(["done", "percentage"]).optional().default("done"),
  targetPercent: z.number().int().min(0).max(100).optional().default(100),
});

export const questObjectiveSchema = z.object({
  id: z.string().trim().min(1),
  questId: z.string().trim().min(1),
  text: z.string().trim().min(1),
  required: z.boolean().default(true),
  targetActivityId: z.string().trim().optional(),
});

export const challengeConfigSchema = z.object({
  timeLimitSeconds: z.number().int().positive().nullable().optional(),
  maxAttempts: z.number().int().positive().nullable().optional(),
  passScorePercent: z.number().int().min(0).max(100).nullable().optional(),
});

export const questSchema = z.object({
  locationId: z.string().trim().min(1, "Location is required"),
  scenarioId: z.string().trim().min(1, "Scenario is required"),
  type: z.enum(["main", "side", "challenge"]),
  order: z.number().int().min(0),
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().default(""),
  story: z.string().trim().default(""),
  requirements: z.array(questRequirementSchema).default([]),
  objectives: z.array(questObjectiveSchema).default([]),
  reward: worldRewardSchema.default({ exp: 0 }),
  activityIds: z.array(z.string().trim().min(1)).default([]),
  challengeConfig: challengeConfigSchema.nullable().optional(),
});

const activityBaseSchema = z.object({
  id: z.string().trim().min(1),
  questId: z.string().trim().min(1),
  objectiveId: z.string().trim().min(1),
  title: z.string().trim().min(1),
  prompt: z.string().trim().min(1),
  xp: z.number().int().min(0).default(0),
  feedbackCorrect: z.string().trim().default("Correct!"),
  feedbackWrong: z.string().trim().default("Try again."),
});

export const activitySchema = z.discriminatedUnion("kind", [
  activityBaseSchema.extend({
    kind: z.literal("hanzi_recognition"),
    payload: z.object({
      targetHanzi: z.string().trim().min(1),
      pinyin: z.string().trim().min(1),
      meaning: z.string().trim().min(1),
      options: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            hanzi: z.string().trim().min(1),
            label: z.string().trim().min(1),
          }),
        )
        .min(2),
      correctOptionId: z.string().trim().min(1),
    }),
  }),
  activityBaseSchema.extend({
    kind: z.literal("vocabulary_matching"),
    payload: z.object({
      pairs: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            left: z.string().trim().min(1),
            right: z.string().trim().min(1),
          }),
        )
        .min(1),
    }),
  }),
  activityBaseSchema.extend({
    kind: z.literal("listening_comprehension"),
    payload: z.object({
      audioText: z.string().trim().optional().default(""),
      audioUrl: z.string().trim().optional(),
      audioLabel: z.string().trim().min(1),
      options: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            label: z.string().trim().min(1),
          }),
        )
        .min(2),
      correctOptionId: z.string().trim().min(1),
      transcript: z.string().trim().optional(),
    }),
  }),
  activityBaseSchema.extend({
    kind: z.literal("sentence_arrangement"),
    payload: z.object({
      tokens: z.array(z.string().trim().min(1)).min(2),
      correctOrder: z.array(z.string().trim().min(1)).min(2),
      translation: z.string().trim().default(""),
    }),
  }),
  activityBaseSchema.extend({
    kind: z.literal("dialogue_practice"),
    payload: z.object({
      npcName: z.string().trim().min(1),
      npcAvatar: z.string().trim().min(1).default("🙂"),
      npcLine: z.string().trim().min(1),
      npcLineHanzi: z.string().trim().optional(),
      npcLinePinyin: z.string().trim().optional(),
      options: z
        .array(
          z.object({
            id: z.string().trim().min(1),
            text: z.string().trim().min(1),
            hanzi: z.string().trim().optional(),
            pinyin: z.string().trim().optional(),
            isCorrect: z.boolean(),
            responseFeedback: z.string().trim().min(1),
          }),
        )
        .min(1),
    }),
  }),
]);

export type WorldGeneralInput = z.infer<typeof worldGeneralSchema>;
export type RegionInput = z.infer<typeof regionSchema>;
export type LocationInput = z.infer<typeof locationSchema>;
export type ScenarioInput = z.infer<typeof scenarioSchema>;
export type NpcInput = z.infer<typeof npcSchema>;
export type QuestInput = z.infer<typeof questSchema>;
export type ActivityInput = z.infer<typeof activitySchema>;

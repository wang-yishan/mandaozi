import { z } from "zod";

export const worldStatusSchema = z.enum([
  "locked",
  "available",
  "in_progress",
  "completed",
]);

export const worldRequirementSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("complete_world"),
    worldId: z.string().min(1),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("complete_main_quests"),
    worldId: z.string().min(1),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("complete_locations"),
    worldId: z.string().min(1),
    locationIds: z.array(z.string().min(1)).optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("reach_exp"),
    worldId: z.string().min(1),
    exp: z.number().int().nonnegative(),
  }),
]);

export type WorldRequirementSchema = z.infer<typeof worldRequirementSchema>;

export const worldEventTypeSchema = z.enum([
  "quest_started",
  "quest_completed",
  "activity_completed",
  "world_completed",
]);

export const recordWorldEventInputSchema = z.object({
  worldId: z.string().min(1),
  locationId: z.string().min(1).nullable().optional(),
  questId: z.string().min(1).nullable().optional(),
  activityId: z.string().min(1).nullable().optional(),
  eventType: worldEventTypeSchema,
  score: z.number().nullable().optional(),
  exp: z.number().int().optional(),
});

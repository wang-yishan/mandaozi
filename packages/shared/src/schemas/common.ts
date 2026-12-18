import { z } from "zod";

/** Common primitive schemas for shared domain contracts. */
export const nonEmptyStringSchema = z.string().min(1);
export const isoDateStringSchema = z.string().datetime();
export const percentageScoreSchema = z.number().min(0).max(100);

export type NonEmptyString = z.infer<typeof nonEmptyStringSchema>;
export type IsoDateString = z.infer<typeof isoDateStringSchema>;
export type PercentageScore = z.infer<typeof percentageScoreSchema>;

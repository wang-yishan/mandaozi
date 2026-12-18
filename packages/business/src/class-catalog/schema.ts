import { z } from "zod";
import {
  CATALOG_SORTS,
  COURSE_LEVELS,
  COURSE_TOPICS,
  COURSE_TYPES,
  LEARNING_METHODS,
  PRICE_BANDS,
} from "./types";

export const courseLevelSchema = z.enum(COURSE_LEVELS);
export const courseTypeSchema = z.enum(COURSE_TYPES);
export const learningMethodSchema = z.enum(LEARNING_METHODS);
export const courseTopicSchema = z.enum(COURSE_TOPICS);
export const priceBandSchema = z.enum(PRICE_BANDS);
export const catalogSortSchema = z.enum(CATALOG_SORTS);

export const catalogFiltersSchema = z.object({
  search: z.string(),
  levels: z.array(courseLevelSchema),
  types: z.array(courseTypeSchema),
  methods: z.array(learningMethodSchema),
  priceBand: priceBandSchema,
  topic: courseTopicSchema.nullable(),
});

export type CatalogFiltersSchema = z.infer<typeof catalogFiltersSchema>;

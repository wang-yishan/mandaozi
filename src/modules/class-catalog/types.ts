export const COURSE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type CourseLevel = (typeof COURSE_LEVELS)[number];

export const COURSE_TYPES = ["regular", "intensive", "private"] as const;
export type CourseType = (typeof COURSE_TYPES)[number];

export const LEARNING_METHODS = ["live_online", "self_paced"] as const;
export type LearningMethod = (typeof LEARNING_METHODS)[number];

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export const COURSE_TOPICS = [
  "hsk",
  "percakapan",
  "bisnis",
  "anak",
  "pinyin",
  "ujian",
] as const;
export type CourseTopic = (typeof COURSE_TOPICS)[number];

export type CoverTone =
  | "blue"
  | "indigo"
  | "teal"
  | "violet"
  | "amber"
  | "rose";

export type CourseDurationUnit = "bulan" | "minggu" | "sesi";

export interface CourseDuration {
  value: number;
  unit: CourseDurationUnit;
}

export interface CatalogCourse {
  id: string;
  name: string;
  description: string;
  level: CourseLevel;
  hskLevels: readonly HskLevel[];
  type: CourseType;
  learningMethod: LearningMethod;
  duration: CourseDuration;
  priceIdr: number;
  topics: readonly CourseTopic[];
  coverHanzi: string;
  coverTone: CoverTone;
  recommendationRank?: number;
  enrollmentClassId?: string;
}

export const PRICE_BANDS = [
  "all",
  "under_500",
  "500_1000",
  "1000_1500",
  "over_1500",
] as const;
export type PriceBand = (typeof PRICE_BANDS)[number];

export const CATALOG_SORTS = [
  "recommended",
  "price_asc",
  "price_desc",
  "name_asc",
] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export interface CatalogFilters {
  search: string;
  levels: CourseLevel[];
  types: CourseType[];
  methods: LearningMethod[];
  priceBand: PriceBand;
  topic: CourseTopic | null;
}

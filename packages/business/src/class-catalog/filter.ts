import {
  COURSE_LEVEL_LABELS,
  COURSE_LEVEL_LABELS_EN,
  COURSE_TOPIC_LABELS,
  COURSE_TOPIC_LABELS_EN,
  COURSE_TYPE_LABELS,
  COURSE_TYPE_LABELS_EN,
  LEARNING_METHOD_LABELS,
  LEARNING_METHOD_LABELS_EN,
} from "./data";
import type {
  CatalogCourse,
  CatalogFilters,
  CatalogSort,
  CourseTopic,
  HskLevel,
  PriceBand,
} from "./types";

export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  search: "",
  levels: [],
  types: [],
  methods: [],
  priceBand: "all",
  topic: null,
};

const PRICE_BAND_RANGES: Record<
  PriceBand,
  { min: number; maxExclusive: number | null }
> = {
  all: { min: 0, maxExclusive: null },
  under_500: { min: 0, maxExclusive: 500_000 },
  "500_1000": { min: 500_000, maxExclusive: 1_000_000 },
  "1000_1500": { min: 1_000_000, maxExclusive: 1_500_000 },
  over_1500: { min: 1_500_000, maxExclusive: null },
};

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function formatPrice(priceIdr: number): string {
  const n = Number.isFinite(priceIdr) ? Math.max(0, Math.round(priceIdr)) : 0;
  const grouped = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp${grouped}`;
}

export function formatDuration(course: CatalogCourse): string {
  return `${course.duration.value} ${course.duration.unit}`;
}

export function formatHskLevels(levels: readonly HskLevel[]): string {
  const sorted = [...levels].sort((a, b) => a - b);
  if (sorted.length === 0) return "HSK";
  if (sorted.length === 1) return `HSK ${sorted[0]}`;
  const contiguous = sorted.every(
    (value, index) => index === 0 || value === sorted[index - 1] + 1,
  );
  if (contiguous) return `HSK ${sorted[0]}–${sorted[sorted.length - 1]}`;
  return `HSK ${sorted.join(", ")}`;
}

export function getCourseSearchText(course: CatalogCourse): string {
  return normalizeText(
    [
      course.name,
      course.description,
      COURSE_LEVEL_LABELS[course.level],
      COURSE_LEVEL_LABELS_EN[course.level],
      COURSE_TYPE_LABELS[course.type],
      COURSE_TYPE_LABELS_EN[course.type],
      LEARNING_METHOD_LABELS[course.learningMethod],
      LEARNING_METHOD_LABELS_EN[course.learningMethod],
      formatHskLevels(course.hskLevels),
      ...course.hskLevels.map((level) => `HSK ${level}`),
      course.coverHanzi,
      ...course.topics.map((topic) => COURSE_TOPIC_LABELS[topic]),
      ...course.topics.map((topic) => COURSE_TOPIC_LABELS_EN[topic]),
    ].join(" "),
  );
}

function matchesPriceBand(priceIdr: number, band: PriceBand): boolean {
  const range = PRICE_BAND_RANGES[band];
  return (
    priceIdr >= range.min &&
    (range.maxExclusive === null || priceIdr < range.maxExclusive)
  );
}

export function filterCourses(
  courses: readonly CatalogCourse[],
  filters: CatalogFilters,
): CatalogCourse[] {
  const search = normalizeText(filters.search);
  return courses.filter((course) => {
    if (filters.levels.length > 0 && !filters.levels.includes(course.level)) {
      return false;
    }
    if (filters.types.length > 0 && !filters.types.includes(course.type)) {
      return false;
    }
    if (
      filters.methods.length > 0 &&
      !filters.methods.includes(course.learningMethod)
    ) {
      return false;
    }
    if (!matchesPriceBand(course.priceIdr, filters.priceBand)) {
      return false;
    }
    if (filters.topic !== null && !course.topics.includes(filters.topic)) {
      return false;
    }
    if (search.length > 0 && !getCourseSearchText(course).includes(search)) {
      return false;
    }
    return true;
  });
}

function compareName(
  a: CatalogCourse,
  b: CatalogCourse,
  locale = "id",
): number {
  return a.name.localeCompare(b.name, locale, { sensitivity: "base" });
}

function recommendationRank(course: CatalogCourse): number {
  return course.recommendationRank ?? Number.MAX_SAFE_INTEGER;
}

export function sortCourses(
  courses: readonly CatalogCourse[],
  sort: CatalogSort,
  locale = "id",
): CatalogCourse[] {
  const list = [...courses];
  switch (sort) {
    case "price_asc":
      return list.sort(
        (a, b) => a.priceIdr - b.priceIdr || compareName(a, b, locale),
      );
    case "price_desc":
      return list.sort(
        (a, b) => b.priceIdr - a.priceIdr || compareName(a, b, locale),
      );
    case "name_asc":
      return list.sort((a, b) => compareName(a, b, locale));
    default:
      return list.sort(
        (a, b) =>
          recommendationRank(a) - recommendationRank(b) ||
          compareName(a, b, locale),
      );
  }
}

export function applyCatalog(
  courses: readonly CatalogCourse[],
  filters: CatalogFilters,
  sort: CatalogSort,
  locale = "id",
): CatalogCourse[] {
  return sortCourses(filterCourses(courses, filters), sort, locale);
}

export function toggleValue<T>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
}

export function countActiveFilters(filters: CatalogFilters): number {
  return (
    filters.levels.length +
    filters.types.length +
    filters.methods.length +
    (filters.priceBand !== "all" ? 1 : 0) +
    (filters.topic !== null ? 1 : 0)
  );
}

export function getEnrollmentHref(course: CatalogCourse): string {
  const query = course.enrollmentClassId
    ? `?class=${encodeURIComponent(course.enrollmentClassId)}`
    : "";
  return `/kelas-mandarin${query}#daftar`;
}

export function isCourseTopic(value: string | null): value is CourseTopic {
  return (
    value === "hsk" ||
    value === "percakapan" ||
    value === "bisnis" ||
    value === "anak" ||
    value === "pinyin" ||
    value === "ujian"
  );
}

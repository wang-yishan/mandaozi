import { describe, expect, it } from "bun:test";
import { DEMO_COURSES } from "./data";
import {
  applyCatalog,
  EMPTY_CATALOG_FILTERS,
  filterCourses,
  formatDuration,
  formatHskLevels,
  formatPrice,
  getEnrollmentHref,
  normalizeText,
  sortCourses,
} from "./filter";
import type { CatalogCourse, CatalogFilters } from "./types";

const sample: CatalogCourse[] = [
  {
    id: "a",
    name: "Mandarin Foundations HSK 1",
    description: "Pinyin dan percakapan dasar",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 650_000,
    topics: ["hsk", "percakapan"],
    coverHanzi: "你",
    coverTone: "blue",
    recommendationRank: 1,
  },
  {
    id: "b",
    name: "Business Mandarin",
    description: "Mandarin untuk rapat",
    level: "intermediate",
    hskLevels: [3, 4],
    type: "private",
    learningMethod: "live_online",
    duration: { value: 8, unit: "sesi" },
    priceIdr: 2_400_000,
    topics: ["bisnis"],
    coverHanzi: "商",
    coverTone: "violet",
  },
  {
    id: "c",
    name: "Pinyin Self-Paced",
    description: "Belajar Mandarin mandiri",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "self_paced",
    duration: { value: 1, unit: "bulan" },
    priceIdr: 299_000,
    topics: ["pinyin", "hsk"],
    coverHanzi: "音",
    coverTone: "teal",
  },
];

function filters(overrides: Partial<CatalogFilters>): CatalogFilters {
  return { ...EMPTY_CATALOG_FILTERS, ...overrides };
}

describe("formatting", () => {
  it("formats Indonesian rupiah with thousands separators", () => {
    expect(formatPrice(650_000)).toBe("Rp650.000");
    expect(formatPrice(1_150_000)).toBe("Rp1.150.000");
    expect(formatPrice(299_000)).toBe("Rp299.000");
  });

  it("formats duration", () => {
    expect(formatDuration(sample[0])).toBe("3 bulan");
    expect(formatDuration(sample[1])).toBe("8 sesi");
  });

  it("formats HSK levels", () => {
    expect(formatHskLevels([1])).toBe("HSK 1");
    expect(formatHskLevels([1, 2])).toBe("HSK 1–2");
    expect(formatHskLevels([3, 4])).toBe("HSK 3–4");
    expect(formatHskLevels([5, 6])).toBe("HSK 5–6");
  });

  it("normalizes search text", () => {
    expect(normalizeText("  Percakapan  ")).toBe("percakapan");
    expect(normalizeText("Café")).toBe("cafe");
  });
});

describe("filterCourses", () => {
  it("returns all courses when no filters are active", () => {
    expect(filterCourses(sample, EMPTY_CATALOG_FILTERS)).toHaveLength(3);
    expect(filterCourses(DEMO_COURSES, EMPTY_CATALOG_FILTERS)).toHaveLength(
      DEMO_COURSES.length,
    );
  });

  it("ORs within a group and ANDs across groups", () => {
    const bothLevels = filterCourses(
      sample,
      filters({ levels: ["beginner", "intermediate"] }),
    );
    expect(bothLevels).toHaveLength(3);

    const beginnerLive = filterCourses(
      sample,
      filters({ levels: ["beginner"], methods: ["live_online"] }),
    );
    expect(beginnerLive.map((c) => c.id)).toEqual(["a"]);

    const beginnerSelfPaced = filterCourses(
      sample,
      filters({ levels: ["beginner"], methods: ["self_paced"] }),
    );
    expect(beginnerSelfPaced.map((c) => c.id)).toEqual(["c"]);
  });

  it("filters by class type", () => {
    expect(
      filterCourses(sample, filters({ types: ["private"] })).map((c) => c.id),
    ).toEqual(["b"]);
  });

  it("matches search across name, level, method, HSK, and topic", () => {
    expect(
      filterCourses(sample, filters({ search: "business" })).map((c) => c.id),
    ).toEqual(["b"]);
    expect(
      filterCourses(sample, filters({ search: "pemula" })).map((c) => c.id),
    ).toEqual(["a", "c"]);
    expect(
      filterCourses(sample, filters({ search: "mandiri" })).map((c) => c.id),
    ).toEqual(["c"]);
    expect(
      filterCourses(sample, filters({ search: "hsk 4" })).map((c) => c.id),
    ).toEqual(["b"]);
    expect(
      filterCourses(sample, filters({ search: "pinyin" })).map((c) => c.id),
    ).toEqual(["a", "c"]);
  });

  it("filters by topic", () => {
    expect(
      filterCourses(sample, filters({ topic: "bisnis" })).map((c) => c.id),
    ).toEqual(["b"]);
  });

  it("filters by price band with exclusive upper boundaries", () => {
    expect(
      filterCourses(sample, filters({ priceBand: "under_500" })).map(
        (c) => c.id,
      ),
    ).toEqual(["c"]);
    expect(
      filterCourses(sample, filters({ priceBand: "500_1000" })).map(
        (c) => c.id,
      ),
    ).toEqual(["a"]);
    expect(
      filterCourses(sample, filters({ priceBand: "over_1500" })).map(
        (c) => c.id,
      ),
    ).toEqual(["b"]);
  });

  it("combines search with filters using AND", () => {
    const result = filterCourses(
      sample,
      filters({ search: "mandarin", levels: ["beginner"], types: ["regular"] }),
    );
    expect(result.map((c) => c.id)).toEqual(["a", "c"]);
  });
});

describe("sortCourses", () => {
  it("sorts by recommendation first, then name", () => {
    const sorted = sortCourses(sample, "recommended");
    expect(sorted[0].id).toBe("a");
  });

  it("sorts by price ascending and descending", () => {
    expect(sortCourses(sample, "price_asc").map((c) => c.id)).toEqual([
      "c",
      "a",
      "b",
    ]);
    expect(sortCourses(sample, "price_desc").map((c) => c.id)).toEqual([
      "b",
      "a",
      "c",
    ]);
  });

  it("sorts by name", () => {
    expect(sortCourses(sample, "name_asc").map((c) => c.name)).toEqual([
      "Business Mandarin",
      "Mandarin Foundations HSK 1",
      "Pinyin Self-Paced",
    ]);
  });

  it("does not mutate input", () => {
    const input = [...sample];
    sortCourses(input, "price_asc");
    expect(input.map((c) => c.id)).toEqual(["a", "b", "c"]);
  });
});

describe("applyCatalog", () => {
  it("filters then sorts", () => {
    const result = applyCatalog(
      sample,
      filters({ levels: ["beginner"] }),
      "price_asc",
    );
    expect(result.map((c) => c.id)).toEqual(["c", "a"]);
  });
});

describe("getEnrollmentHref", () => {
  it("includes an encoded class id when mapped", () => {
    const href = getEnrollmentHref({
      ...sample[0],
      enrollmentClassId: "class-seed-2",
    });
    expect(href).toBe("/kelas-intensive?class=class-seed-2#daftar");
  });

  it("falls back to the enrollment page", () => {
    expect(getEnrollmentHref(sample[0])).toBe("/kelas-intensive#daftar");
  });
});

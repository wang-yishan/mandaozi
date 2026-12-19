import { describe, expect, it } from "bun:test";
import {
  SONG_CATALOG,
  SONG_CATEGORIES,
  filterSongs,
  getSongById,
} from "@mandaozi/shared/playground/songs/catalog";
import en from "@/i18n/messages/en/playground.json";
import id from "@/i18n/messages/id/playground.json";
import { getReadingCategoryById, READING_CATEGORIES } from "./categories";
import { getStoryByLocationId } from "./stories";

function getByPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, segment) => {
    if (!current || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[segment];
  }, source);
}

describe("song catalog (registered songs)", () => {
  it("keeps standard reading categories as home and cafe only", () => {
    expect(READING_CATEGORIES.map((c) => c.id)).toEqual(["home", "cafe"]);
    expect(getReadingCategoryById("song" as never)).toBeUndefined();
  });

  it("does not expose songs as location stories", () => {
    expect(getStoryByLocationId("home" as never)?.id).toBe("home-scene");
    expect(getStoryByLocationId("song" as never)).toBeUndefined();
  });

  it("registers qing-fei-de-yi in the song catalog", () => {
    const entry = getSongById("qing-fei-de-yi");
    expect(entry).toBeDefined();
    expect(SONG_CATALOG.some((song) => song.meta.id === "qing-fei-de-yi")).toBe(
      true,
    );
    expect(entry?.meta.title).toEqual({ id: "情非得已", en: "Qing Fei De Yi" });
    expect(entry?.meta.artist).toBe("庾澄庆 (Harlem Yu)");
    expect(entry?.meta.categories.length).toBeGreaterThan(0);
    expect(entry?.data.lines.length).toBeGreaterThan(0);
  });

  it("uses valid song categories for every registered song", () => {
    const allowed = new Set(SONG_CATEGORIES.map((c) => c.id));
    for (const song of SONG_CATALOG) {
      expect(song.meta.id.trim().length).toBeGreaterThan(0);
      for (const category of song.meta.categories) {
        expect(allowed.has(category)).toBe(true);
      }
    }
  });

  it("has valid lyric lines (pinyin aligned per character, meanings present)", () => {
    const song = getSongById("qing-fei-de-yi");
    expect(song).toBeDefined();
    if (!song) return;

    const ids = new Set<string>();
    for (const line of song.data.lines) {
      expect(line.id).toBeTruthy();
      expect(ids.has(line.id)).toBe(false);
      ids.add(line.id);

      expect(line.hanzi.trim().length).toBeGreaterThan(0);
      const chars = Array.from(line.hanzi);
      expect(line.pinyin.length).toBe(chars.length);

      chars.forEach((ch, i) => {
        if (/\p{Script=Han}/u.test(ch)) {
          expect(line.pinyin[i]).toBeTruthy();
        }
      });

      expect(typeof line.meaning.id).toBe("string");
      expect(typeof line.meaning.en).toBe("string");
      expect(line.meaning.id.length).toBeGreaterThan(0);
      expect(line.meaning.en.length).toBeGreaterThan(0);
    }
  });

  it("filters songs by query and categories (business logic)", () => {
    expect(filterSongs(SONG_CATALOG, { query: "qing" })).toHaveLength(1);
    expect(filterSongs(SONG_CATALOG, { query: "庾澄庆" })).toHaveLength(1);
    expect(filterSongs(SONG_CATALOG, { query: "no-match-value" })).toHaveLength(
      0,
    );
    expect(filterSongs(SONG_CATALOG, { categories: ["mandopop"] }).length).toBe(
      SONG_CATALOG.length,
    );
    expect(filterSongs(SONG_CATALOG, { categories: ["ost"] }).length).toBeGreaterThan(
      0,
    );
  });

  it("has required i18n keys in both locales", () => {
    const keys = [
      "reading.variants.label",
      "reading.variants.standard.title",
      "reading.variants.standard.description",
      "reading.variants.song.title",
      "reading.variants.song.description",
      "reading.song.label",
      "reading.song.backToVariants",
      "reading.song.backToCatalog",
      "reading.song.annotationLabel",
      "reading.song.togglePinyin",
      "reading.song.toggleZhuyin",
      "reading.song.toggleMeaning",
      "reading.song.meaningLabel",
      "reading.song.catalog.title",
      "reading.song.catalog.subtitle",
      "reading.song.catalog.searchLabel",
      "reading.song.catalog.searchPlaceholder",
      "reading.song.catalog.filterLabel",
      "reading.song.catalog.allCategories",
      "reading.song.catalog.resultCount",
      "reading.song.catalog.lineCount",
      "reading.song.catalog.empty",
      "reading.song.catalog.categories.mandopop",
      "reading.song.catalog.categories.ballad",
      "reading.song.catalog.categories.ost",
    ];
    for (const key of keys) {
      expect(typeof getByPath(id, key)).toBe("string");
      expect(typeof getByPath(en, key)).toBe("string");
    }
  });
});

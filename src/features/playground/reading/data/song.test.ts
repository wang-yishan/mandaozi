import { describe, expect, it } from "bun:test";
import song from "@mandaozi/shared/playground/songs/data/qing-fei-de-yi.json";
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

describe("qing fei de yi song data", () => {
  it("keeps standard reading categories as home and cafe only", () => {
    expect(READING_CATEGORIES.map((c) => c.id)).toEqual(["home", "cafe"]);
    expect(getReadingCategoryById("song" as never)).toBeUndefined();
  });

  it("has a song story with title and artist", () => {
    const story = getStoryByLocationId("song");
    expect(story).toBeDefined();
    expect(story?.id).toBe(song.id);
    expect(story?.title).toEqual(song.title);
    expect(story?.artist).toBe(song.artist);
    expect(story?.lines.length).toBe(song.lines.length);
  });

  it("has valid lyric lines (pinyin aligned per character, meanings present)", () => {
    expect(song.id).toBe("qing-fei-de-yi");
    expect(song.lines.length).toBeGreaterThan(0);

    const ids = new Set<string>();
    for (const line of song.lines) {
      expect(line.id).toBeTruthy();
      expect(ids.has(line.id)).toBe(false);
      ids.add(line.id);

      expect(line.hanzi.trim().length).toBeGreaterThan(0);
      const chars = Array.from(line.hanzi);
      expect(line.pinyin.length).toBe(chars.length);

      // Every CJK char must have a non-empty pinyin reading.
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

  it("has required i18n keys in both locales", () => {
    const keys = [
      "reading.variants.label",
      "reading.variants.standard.title",
      "reading.variants.standard.description",
      "reading.variants.song.title",
      "reading.variants.song.description",
      "reading.song.label",
      "reading.song.backToVariants",
    ];
    for (const key of keys) {
      expect(typeof getByPath(id, key)).toBe("string");
      expect(typeof getByPath(en, key)).toBe("string");
    }
  });
});

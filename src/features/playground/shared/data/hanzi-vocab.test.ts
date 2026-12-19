import { describe, expect, it } from "bun:test";

import en from "@/i18n/messages/en/playground.json";
import id from "@/i18n/messages/id/playground.json";
import { HANZI_CATEGORIES } from "./hanzi-vocab";

function getByPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, segment) => {
    if (!current || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[segment];
  }, source);
}

describe("playground hanzi vocab data", () => {
  it("has exactly two categories (home, cafe)", () => {
    expect(HANZI_CATEGORIES.map((category) => category.id)).toEqual([
      "home",
      "cafe",
    ]);
  });

  it("uses single, unique characters per category", () => {
    for (const category of HANZI_CATEGORIES) {
      const chars = category.items.map((item) => item.char);
      expect(chars.length).toBeGreaterThan(0);

      for (const char of chars) {
        expect(Array.from(char).length).toBe(1);
      }

      expect(new Set(chars).size).toBe(chars.length);
    }
  });

  it("has all category and item i18n keys in both locales", () => {
    for (const category of HANZI_CATEGORIES) {
      expect(typeof getByPath(id, category.titleKey)).toBe("string");
      expect(typeof getByPath(en, category.titleKey)).toBe("string");
      expect(typeof getByPath(id, category.descriptionKey)).toBe("string");
      expect(typeof getByPath(en, category.descriptionKey)).toBe("string");

      for (const item of category.items) {
        expect(typeof getByPath(id, item.meaningKey)).toBe("string");
        expect(typeof getByPath(en, item.meaningKey)).toBe("string");
      }
    }
  });

  it("has required reading and menu i18n keys in both locales", () => {
    const keys = [
      "menu.title",
      "menu.backToMenu",
      "menu.options.reading.title",
      "reading.title",
      "reading.subtitle",
      "reading.steps.location",
      "reading.steps.object",
      "reading.steps.read",
      "reading.chooseLocation",
      "reading.chooseObject",
      "reading.next",
      "reading.previous",
      "reading.reveal",
      "reading.hide",
      "reading.progress",
      "reading.tone",
      "reading.tones.neutral",
      "reading.tones.tone1",
      "reading.tones.tone2",
      "reading.tones.tone3",
      "reading.tones.tone4",
      "reading.selfCheck.title",
      "reading.selfCheck.knewIt",
      "reading.selfCheck.reviewAgain",
      "reading.selfCheck.knownCount",
      "reading.selfCheck.reviewCount",
      "reading.retry",
      "reading.breadcrumbHome",
      "listening.title",
      "listening.subtitle",
      "listening.play",
      "listening.replay",
      "listening.progress",
      "listening.score",
      "listening.prompt",
      "listening.correct",
      "listening.incorrect",
      "listening.answer",
      "listening.meaning",
      "listening.pinyin",
      "listening.next",
      "listening.newRound",
      "listening.finish",
      "listening.completeTitle",
      "listening.completeBody",
      "listening.unsupported",
      "listening.optionLabel",
      "listening.pressKeyHint",
      "listening.breadcrumbHome",
      "writing.title",
      "writing.subtitle",
    ];

    for (const key of keys) {
      expect(typeof getByPath(en, key)).toBe("string");
      expect(typeof getByPath(id, key)).toBe("string");
    }
  });
});

import { describe, expect, it } from "bun:test";
import { HSK1_REQUIRED_WORDS, HSK1_WORD_COUNT } from "../data/hsk1-required-words";
import { buildAllListeningQuestions, buildAllReadingQuestions, getHsk1BatchCount } from "../data/hsk1-exercises";
import { HSK1_CHARACTERS } from "../data/hsk1-vocab";

describe("HSK 1 full coverage", () => {
  it("has exactly 300 canonical words", () => {
    expect(HSK1_WORD_COUNT).toBe(300);
    expect(HSK1_REQUIRED_WORDS.length).toBe(300);
    expect(new Set(HSK1_REQUIRED_WORDS.map((w) => w.id)).size).toBe(300);
    expect(new Set(HSK1_REQUIRED_WORDS.map((w) => w.seq)).size).toBe(300);
  });

  it("covers every word in listening exercises", () => {
    const all = buildAllListeningQuestions(1);
    const ids = new Set(all.map((q) => q.wordId));
    expect(ids.size).toBe(300);
  });

  it("covers every word in reading exercises", () => {
    const all = buildAllReadingQuestions(1, "en");
    const ids = new Set(all.map((q) => q.wordId));
    expect(ids.size).toBe(300);
  });

  it("covers every word in the writing character pool", () => {
    const sourceWords = new Set(HSK1_CHARACTERS.map((c) => c.sourceWord));
    for (const w of HSK1_REQUIRED_WORDS) {
      expect(sourceWords.has(w.hanzi)).toBe(true);
    }
  });

  it("batches into 6 sets of 50", () => {
    expect(getHsk1BatchCount()).toBe(6);
  });
});

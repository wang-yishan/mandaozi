import { describe, expect, it } from "bun:test";

import type { HskCharEntry, HskIndexFile, HskLevel, HskMeaningIndexFile, HskWordEntry } from "@mandaozi/shared";

import { HskReaderService } from "./application/hsk-reader-service";
import type { HskDataSource } from "./ports";

function makeIndex(): HskIndexFile {
  return {
    "爱": { l: 1, p: "ai" },
    "爱好": { l: 1, p: "aihao" },
    "爸爸|爸": { l: 1, p: "baba|ba" },
    "八": { l: 1, p: "ba" },
    "学习": { l: 1, p: "xuexi" },
    "银行": { l: 2, p: "yinhang" },
  };
}

function makeWords(level: HskLevel): HskWordEntry[] {
  if (level === 1) {
    return [
      { id: "hsk1-0001", seq: 1, hanzi: "爱", traditional: "愛", pinyin: "ài", en: "to love; to like", pos: "V", level: 1 },
      { id: "hsk1-0002", seq: 2, hanzi: "爱好", traditional: "愛好", pinyin: "àihào", en: "hobby; interest", pos: "N/V", level: 1 },
      { id: "hsk1-0003", seq: 3, hanzi: "爸爸|爸", traditional: "爸爸|爸", pinyin: "bàba|bà", en: "father; dad", pos: "N", level: 1 },
      { id: "hsk1-0004", seq: 4, hanzi: "八", traditional: "八", pinyin: "bā", en: "eight; 8", pos: "Num", level: 1 },
      { id: "hsk1-0005", seq: 5, hanzi: "学习", traditional: "學習", pinyin: "xuéxí", en: "to study; to learn", pos: "V", level: 1 },
    ];
  }
  if (level === 2) {
    return [
      { id: "hsk2-0001", seq: 1, hanzi: "银行", traditional: "銀行", pinyin: "yínháng", en: "bank", pos: "N", level: 2 },
    ];
  }
  return [];
}

function makeChars(level: HskLevel): HskCharEntry[] {
  if (level === 1) {
    return [
      { id: "hsk1-c-0001", seq: 1, hanzi: "爱", traditional: "愛", level: 1, writingLevel: 1, freq: 20, examples: "爱 爱好" },
      { id: "hsk1-c-0002", seq: 2, hanzi: "八", traditional: "八", level: 1, writingLevel: 1, freq: 7, examples: "八" },
    ];
  }
  return [];
}

function makeMeaningIndex(): HskMeaningIndexFile {
  return {
    "love": ["爱"],
    "like": ["爱"],
    "hobby": ["爱好"],
    "interest": ["爱好"],
    "father": ["爸爸|爸"],
    "dad": ["爸爸|爸"],
    "eight": ["八"],
    "study": ["学习"],
    "learn": ["学习"],
    "bank": ["银行"],
  };
}

class FakeSource implements HskDataSource {
  indexLoads = 0;
  wordLoads: HskLevel[] = [];
  charLoads: HskLevel[] = [];
  meaningLoads = 0;

  async loadIndex(): Promise<HskIndexFile> {
    this.indexLoads++;
    return makeIndex();
  }
  async loadWords(level: HskLevel): Promise<HskWordEntry[]> {
    this.wordLoads.push(level);
    return makeWords(level);
  }
  async loadChars(level: HskLevel): Promise<HskCharEntry[]> {
    this.charLoads.push(level);
    return makeChars(level);
  }
  async loadMeanings(): Promise<HskMeaningIndexFile> {
    this.meaningLoads++;
    return makeMeaningIndex();
  }
}

describe("HskReaderService", () => {
  it("bootstraps index once (idempotent)", async () => {
    const src = new FakeSource();
    const reader = new HskReaderService(src);
    await Promise.all([reader.ready(), reader.ready(), reader.ready()]);
    expect(src.indexLoads).toBe(1);
  });

  it("throws when used before ready()", () => {
    const reader = new HskReaderService(new FakeSource());
    expect(() => reader.getRoute("爱")).toThrow(/not ready/i);
  });

  it("resolves exact route and pinyin in O(1) map lookup", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    expect(reader.getRoute("爱")).toEqual({ hanzi: "爱", level: 1, pinyin: "ai" });
    expect(reader.getPinyin("学习")).toBe("xuexi");
    expect(reader.getLevel("银行")).toBe(2);
    expect(reader.getRoute("不存在")).toBeNull();
  });

  it("resolves variant aliases to canonical route", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    expect(reader.getRoute("爸")?.hanzi).toBe("爸爸|爸");
    expect(reader.getRoute("爸爸")?.hanzi).toBe("爸爸|爸");
    expect(reader.getRoute("爸爸|爸")?.hanzi).toBe("爸爸|爸");
  });

  it("findByPinyin exact is O(1)", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    const hits = reader.findByPinyin("ai");
    expect(hits.map((h) => h.hanzi)).toEqual(["爱"]);
  });

  it("findByPinyin resolves variant pinyin parts", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    expect(reader.findByPinyin("baba").map((h) => h.hanzi)).toEqual(["爸爸|爸"]);
    expect(reader.findByPinyin("ba").map((h) => h.hanzi).sort()).toEqual(["八", "爸爸|爸"].sort());
  });

  it("searchPinyin prefix uses binary search (returns matches)", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    // "ba" matches "ba" (八) and "baba|ba" (爸爸|爸)
    const hits = reader.searchPinyin("ba", 10);
    const hanzi = hits.map((h) => h.hanzi);
    expect(hanzi).toContain("八");
    expect(hanzi).toContain("爸爸|爸");
  });

  it("searchHanzi prefix finds alias keys", async () => {
    const reader = new HskReaderService(new FakeSource());
    await reader.ready();
    const hits = reader.searchHanzi("爸", 10);
    expect(hits.some((h) => h.hanzi === "爸爸|爸")).toBe(true);
  });

  it("lazy-loads only the needed word level and caches it", async () => {
    const src = new FakeSource();
    const reader = new HskReaderService(src);
    await reader.ready();

    const w1 = await reader.getWord("学习");
    expect(w1?.en).toContain("study");
    expect(src.wordLoads).toEqual([1]);

    // second lookup hits cache (no new load)
    const w2 = await reader.getWord("爱");
    expect(w2?.id).toBe("hsk1-0001");
    expect(src.wordLoads).toEqual([1]);

    // different level loads only that level
    const w3 = await reader.getWord("银行");
    expect(w3?.level).toBe(2);
    expect(src.wordLoads).toEqual([1, 2]);
  });

  it("lookupManyWords groups by level (loads each level once)", async () => {
    const src = new FakeSource();
    const reader = new HskReaderService(src);
    const results = await reader.lookupManyWords(["爱", "学习", "银行", "不存在", "八"]);
    expect(results.map((r) => r?.hanzi ?? null)).toEqual(["爱", "学习", "银行", null, "八"]);
    // level 1 and 2 loaded once each
    expect(src.wordLoads.filter((l) => l === 1).length).toBe(1);
    expect(src.wordLoads.filter((l) => l === 2).length).toBe(1);
    expect(src.wordLoads.length).toBe(2);
  });

  it("annotateText resolves per character without loading detail files", async () => {
    const src = new FakeSource();
    const reader = new HskReaderService(src);
    await reader.ready();
    const tokens = reader.annotateText("我爱学习");
    expect(tokens.map((t) => t.char)).toEqual(["我", "爱", "学", "习"]);
    expect(tokens[0].route).toBeNull();
    expect(tokens[1].route?.level).toBe(1);
    // "学" and "习" are not in our tiny index, only "学习" is
    expect(tokens[2].route).toBeNull();
    expect(src.wordLoads.length).toBe(0);
    expect(src.charLoads.length).toBe(0);
  });

  it("searchMeaning uses inverted index (O(1) token lookup)", async () => {
    const src = new FakeSource();
    const reader = new HskReaderService(src);
    await reader.ready();
    const hits = await reader.searchMeaning("study", 10);
    expect(hits[0]?.hanzi).toBe("学习");
    expect(src.meaningLoads).toBe(1);
    // no word detail files needed
    expect(src.wordLoads.length).toBe(0);
  });
});

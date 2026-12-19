import { describe, expect, it } from "bun:test";

import { filterDictionaryWords, matchesDictionaryQuery } from "./filter";

const words = [
  { hanzi: "你好", pinyin: "nǐ hǎo", en: "hello", id: "halo", hsk: "HSK1" },
  { hanzi: "谢谢", pinyin: "xièxie", en: "thanks", id: "terima kasih", hsk: "HSK1" },
  { hanzi: "再见", pinyin: "zàijiàn", en: "goodbye", id: "sampai jumpa", hsk: "HSK2" },
];

describe("dictionary filter domain", () => {
  it("matches by hanzi/pinyin/english/indonesian", () => {
    expect(matchesDictionaryQuery(words[0], "nǐ")).toBe(true);
    expect(matchesDictionaryQuery(words[0], "hello")).toBe(true);
    expect(matchesDictionaryQuery(words[1], "terima")).toBe(true);
    expect(matchesDictionaryQuery(words[2], "你好")).toBe(false);
  });

  it("filters by query and hsk/favorites", () => {
    expect(
      filterDictionaryWords(words, { query: "hǎo", filter: "All", favorites: [] }).map((w) => w.hanzi),
    ).toEqual(["你好"]);
    expect(
      filterDictionaryWords(words, { query: "", filter: "HSK2", favorites: [] }).map((w) => w.hanzi),
    ).toEqual(["再见"]);
    expect(
      filterDictionaryWords(words, { query: "", filter: "Favorites", favorites: ["谢谢"] }).map((w) => w.hanzi),
    ).toEqual(["谢谢"]);
  });
});

import { describe, expect, it } from "bun:test";

import { alignPinyinToChars } from "./pinyin";

describe("alignPinyinToChars", () => {
  it("aligns pinyin to each character and lowercases", () => {
    expect(alignPinyinToChars("你好", ["Nǐ", "Hǎo"])).toEqual(["nǐ", "hǎo"]);
  });

  it("returns empty strings for punctuation and keeps alignment", () => {
    expect(
      alignPinyinToChars("这是我的家。", [
        "Zhè",
        "Shì",
        "Wǒ",
        "De",
        "Jiā",
        "。",
      ]),
    ).toEqual(["zhè", "shì", "wǒ", "de", "jiā", ""]);
  });

  it("handles spaces and mixed punctuation", () => {
    expect(
      alignPinyinToChars("你好，坐吧！", [
        "Nǐ",
        "Hǎo",
        "，",
        "Zuò",
        "Bā",
        "！",
      ]),
    ).toEqual(["nǐ", "hǎo", "", "zuò", "bā", ""]);
  });

  it("returns empty array for empty text", () => {
    expect(alignPinyinToChars("", [])).toEqual([]);
  });

  it("is defensive when pinyin length mismatches", () => {
    expect(alignPinyinToChars("你好", ["nǐ"])).toEqual(["nǐ", ""]);
  });
});

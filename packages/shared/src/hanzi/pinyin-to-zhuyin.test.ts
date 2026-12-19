import { describe, expect, it } from "bun:test";

import { BOPOMOFO_SYLLABLES } from "./data/bopomofo-syllables";
import { toZhuyin, toZhuyinList } from "./pinyin-to-zhuyin";

describe("toZhuyin", () => {
  it("converts common syllables with tone marks", () => {
    expect(toZhuyin("nǐ")).toBe("ㄋㄧˇ");
    expect(toZhuyin("hǎo")).toBe("ㄏㄠˇ");
    expect(toZhuyin("mā")).toBe("ㄇㄚ");
    expect(toZhuyin("má")).toBe("ㄇㄚˊ");
    expect(toZhuyin("mǎ")).toBe("ㄇㄚˇ");
    expect(toZhuyin("mà")).toBe("ㄇㄚˋ");
  });

  it("handles ü syllables", () => {
    expect(toZhuyin("lǜ")).toBe("ㄌㄩˋ");
    expect(toZhuyin("nǚ")).toBe("ㄋㄩˇ");
    expect(toZhuyin("lüè")).toBe("ㄌㄩㄝˋ");
  });

  it("handles special syllables", () => {
    expect(toZhuyin("shuí")).toBe("ㄕㄨㄟˊ");
    expect(toZhuyin("ér")).toBe("ㄦˊ");
    expect(toZhuyin("zhōng")).toBe("ㄓㄨㄥ");
    expect(toZhuyin("xué")).toBe("ㄒㄩㄝˊ");
  });

  it("handles neutral tone with leading mark", () => {
    expect(toZhuyin("ma5")).toBe("˙ㄇㄚ");
  });

  it("returns empty for empty input and passes through unknown", () => {
    expect(toZhuyin("")).toBe("");
    expect(toZhuyin("   ")).toBe("");
  });

  it("converts lists index-aligned", () => {
    expect(toZhuyinList(["nǐ", "hǎo"])).toEqual(["ㄋㄧˇ", "ㄏㄠˇ"]);
  });

  it("covers common syllables in the static bopomofo DB", () => {
    expect(Object.keys(BOPOMOFO_SYLLABLES).length).toBeGreaterThan(390);
    expect(BOPOMOFO_SYLLABLES["zhong"]).toBe("ㄓㄨㄥ");
    expect(BOPOMOFO_SYLLABLES["lü"]).toBe("ㄌㄩ");
    expect(BOPOMOFO_SYLLABLES["yuan"]).toBe("ㄩㄢ");
  });

  it("returns safe empty output for unknown syllable", () => {
    expect(toZhuyin("zzzz")).toBe("");
  });
});

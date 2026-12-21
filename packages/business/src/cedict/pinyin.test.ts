import { describe, expect, it } from "bun:test";
import {
  numberedPinyinToToneMarked,
  numberedSyllableToToneMarked,
} from "./pinyin";

describe("numbered pinyin to tone-marked", () => {
  it("converts basic syllables", () => {
    expect(numberedSyllableToToneMarked("ni3")).toBe("nǐ");
    expect(numberedSyllableToToneMarked("hao3")).toBe("hǎo");
    expect(numberedSyllableToToneMarked("Zhong1")).toBe("Zhōng");
    expect(numberedSyllableToToneMarked("guo2")).toBe("guó");
    expect(numberedSyllableToToneMarked("shi4")).toBe("shì");
  });

  it("handles neutral tone (5 / no tone number)", () => {
    expect(numberedSyllableToToneMarked("de5")).toBe("de");
    expect(numberedSyllableToToneMarked("r5")).toBe("r");
    expect(numberedSyllableToToneMarked("xx5")).toBe("xx");
  });

  it("handles u: / v as ü with tones", () => {
    expect(numberedSyllableToToneMarked("lu:4")).toBe("lǜ");
    expect(numberedSyllableToToneMarked("nu:3")).toBe("nǚ");
    expect(numberedSyllableToToneMarked("lv4")).toBe("lǜ");
    expect(numberedSyllableToToneMarked("nü3")).toBe("nǚ");
  });

  it("applies tone mark rules (a/e > ou > last vowel)", () => {
    expect(numberedSyllableToToneMarked("lai2")).toBe("lái");
    expect(numberedSyllableToToneMarked("bei3")).toBe("běi");
    expect(numberedSyllableToToneMarked("ou1")).toBe("ōu");
    expect(numberedSyllableToToneMarked("liu2")).toBe("liú");
    expect(numberedSyllableToToneMarked("gui4")).toBe("guì");
  });

  it("handles syllabic nasals", () => {
    expect(numberedSyllableToToneMarked("m2")).toBe("ḿ");
    expect(numberedSyllableToToneMarked("m4")).toBe("m̀");
    expect(numberedSyllableToToneMarked("ng4")).toBe("ǹg");
    expect(numberedSyllableToToneMarked("hng5")).toBe("hng");
  });

  it("converts space-separated pinyin strings", () => {
    expect(numberedPinyinToToneMarked("ni3 hao3")).toBe("nǐ hǎo");
    expect(numberedPinyinToToneMarked("Zhong1 guo2")).toBe("Zhōng guó");
    expect(numberedPinyinToToneMarked("A1 la1 bo2 yu3")).toBe("Ā lā bó yǔ");
    expect(numberedPinyinToToneMarked("xue2 xi2")).toBe("xué xí");
  });

  it("keeps non-pinyin tokens as-is", () => {
    expect(numberedPinyinToToneMarked("xx5")).toBe("xx");
    expect(numberedPinyinToToneMarked("")).toBe("");
  });
});

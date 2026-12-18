import { describe, expect, it } from "bun:test";

import { buildPinyinIndex, hasPrecomputedPinyin } from "./pinyin";

describe("reading pinyin index", () => {
  it("detects precomputed pinyin", () => {
    expect(
      hasPrecomputedPinyin([{ id: "1", hanzi: "你", pinyin: ["nǐ"] }]),
    ).toBe(true);
    expect(hasPrecomputedPinyin([{ id: "1", hanzi: "你" }])).toBe(false);
  });

  it("builds index using injected spell port for missing pinyin", async () => {
    const spellPort = {
      async spell() {
        return ["nǐ", "hǎo"];
      },
    };
    const index = await buildPinyinIndex(
      [
        { id: "a", hanzi: "你好" },
        { id: "b", hanzi: "你", pinyin: ["nǐ"] },
      ],
      spellPort,
    );
    expect(index.get("a")).toEqual(["nǐ", "hǎo"]);
    expect(index.get("b")).toEqual(["nǐ"]);
  });
});

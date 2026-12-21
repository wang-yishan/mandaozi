import { describe, expect, it } from "bun:test";

import { expandHanziAliases, normalizePinyin, tokenizeMeaning } from "./normalize";

describe("normalizePinyin", () => {
  it("strips tones, spaces and lowercases", () => {
    expect(normalizePinyin("xué xí")).toBe("xuexi");
    expect(normalizePinyin("ài")).toBe("ai");
    expect(normalizePinyin("nǚ")).toBe("nv");
    expect(normalizePinyin("lǜ")).toBe("lv");
    expect(normalizePinyin("Ā lā bó yǔ")).toBe("alaboyu");
  });

  it("handles empty/edge input", () => {
    expect(normalizePinyin("")).toBe("");
    expect(normalizePinyin("  ")).toBe("");
  });
});

describe("expandHanziAliases", () => {
  it("keeps plain hanzi as-is", () => {
    expect(expandHanziAliases("学习")).toEqual(["学习"]);
  });

  it("splits pipe variants", () => {
    expect(expandHanziAliases("爸爸|爸")).toEqual(["爸爸|爸", "爸爸", "爸"]);
  });

  it("strips parenthesized example and keeps original", () => {
    expect(expandHanziAliases("第（第二）")).toEqual(["第（第二）", "第"]);
    expect(expandHanziAliases("们（朋友们）")).toEqual(["们（朋友们）", "们"]);
  });

  it("handles mixed case", () => {
    expect(expandHanziAliases("有（一）些")).toEqual(["有（一）些", "有些"]);
  });
});

describe("tokenizeMeaning", () => {
  it("extracts phrase and word tokens", () => {
    const tokens = tokenizeMeaning("to love; to be fond of; to like");
    expect(tokens).toContain("to love");
    expect(tokens).toContain("love");
    expect(tokens).toContain("like");
    expect(tokens).toContain("fond");
  });

  it("returns empty for empty input", () => {
    expect(tokenizeMeaning("")).toEqual([]);
  });
});

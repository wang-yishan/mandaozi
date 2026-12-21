import { describe, expect, it } from "bun:test";
import {
  isCedictCommentOrEmpty,
  makeCedictId,
  normalizeCedictPinyin,
  parseCedictLine,
  parseCedictText,
} from "./parse";

describe("cedict parse", () => {
  it("skips comments and empty lines", () => {
    expect(isCedictCommentOrEmpty("# CC-CEDICT")).toBe(true);
    expect(isCedictCommentOrEmpty("")).toBe(true);
    expect(isCedictCommentOrEmpty("   ")).toBe(true);
    expect(parseCedictLine("# comment")).toBeNull();
    expect(parseCedictLine("")).toBeNull();
  });

  it("parses a standard line with tone numbers", () => {
    const entry = parseCedictLine("中國 中国 [Zhong1 guo2] /China/");
    expect(entry).not.toBeNull();
    expect(entry!).toEqual({
      id: "中國|中国|Zhong1 guo2",
      traditional: "中國",
      simplified: "中国",
      pinyin: "Zhong1 guo2",
      meaningEn: "China",
    });
  });

  it("keeps trad==simp and multiple glosses", () => {
    const entry = parseCedictLine("你好 你好 [ni3 hao3] /hello; hi/hey/");
    expect(entry).not.toBeNull();
    expect(entry!.traditional).toBe("你好");
    expect(entry!.simplified).toBe("你好");
    expect(entry!.pinyin).toBe("ni3 hao3");
    expect(entry!.meaningEn).toBe("hello; hi; hey");
  });

  it("parses entries with punctuation/latin in hanzi field", () => {
    const entry = parseCedictLine("T恤 T恤 [T xu4] /T-shirt/");
    expect(entry).not.toBeNull();
    expect(entry!.simplified).toBe("T恤");
    expect(entry!.pinyin).toBe("T xu4");
    expect(entry!.meaningEn).toBe("T-shirt");
  });

  it("handles malformed lines without throwing by default", () => {
    const errors: string[] = [];
    const entry = parseCedictLine("this is not cedict", 42, {
      onError: (line, lineNumber) => errors.push(`${lineNumber}:${line}`),
    });
    expect(entry).toBeNull();
    expect(errors).toEqual(["42:this is not cedict"]);
  });

  it("throws in strict mode for malformed lines", () => {
    expect(() => parseCedictLine("bad line", 7, { strict: true })).toThrow(
      /Invalid CC-CEDICT line 7/,
    );
  });

  it("dedupes identical ids deterministically in parseCedictText", () => {
    const text = [
      "# header",
      "Foo Foo [foo1] /first/",
      "Foo Foo [foo1] /duplicate/",
      "Bar Bar [bar1] /bar/",
    ].join("\n");

    const entries = parseCedictText(text);
    expect(entries.map((e) => e.id)).toEqual([
      "Foo|Foo|foo1",
      "Foo|Foo|foo1#2",
      "Bar|Bar|bar1",
    ]);
  });

  it("normalizes pinyin for search indexing", () => {
    expect(normalizeCedictPinyin("ni3 hao3")).toBe("nihao");
    expect(normalizeCedictPinyin("Zhong1 guo2")).toBe("zhongguo");
    expect(normalizeCedictPinyin("lu:4 shi4")).toBe("lu:shi");
    expect(normalizeCedictPinyin("A1 la1 bo2 yu3")).toBe("alaboyu");
  });

  it("builds deterministic ids", () => {
    expect(makeCedictId("中國", "中国", "Zhong1 guo2")).toBe(
      "中國|中国|Zhong1 guo2",
    );
  });
});

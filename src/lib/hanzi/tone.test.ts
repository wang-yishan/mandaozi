import { describe, expect, it } from "bun:test";
import { getPinyinTone } from "./tone";

describe("getPinyinTone", () => {
  it("returns 1 for first-tone marks", () => {
    expect(getPinyinTone("mā")).toBe(1);
    expect(getPinyinTone("ā")).toBe(1);
  });

  it("returns 2 for second-tone marks", () => {
    expect(getPinyinTone("má")).toBe(2);
  });

  it("returns 3 for third-tone marks", () => {
    expect(getPinyinTone("nǐ")).toBe(3);
    expect(getPinyinTone("mǎ")).toBe(3);
    expect(getPinyinTone("nǚ")).toBe(3);
  });

  it("returns 4 for fourth-tone marks", () => {
    expect(getPinyinTone("mà")).toBe(4);
    expect(getPinyinTone("nǜ")).toBe(4);
  });

  it("returns 0 for neutral/untouched input", () => {
    expect(getPinyinTone("ma")).toBe(0);
    expect(getPinyinTone("")).toBe(0);
  });
});

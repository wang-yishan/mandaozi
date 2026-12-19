import { describe, expect, it } from "bun:test";

import { toneNumberFromPinyin } from "./tone";

describe("toneNumberFromPinyin", () => {
  it("detects tone marks", () => {
    expect(toneNumberFromPinyin("nǐ")).toBe(3);
    expect(toneNumberFromPinyin("hǎo")).toBe(3);
    expect(toneNumberFromPinyin("mā")).toBe(1);
    expect(toneNumberFromPinyin("má")).toBe(2);
    expect(toneNumberFromPinyin("mà")).toBe(4);
  });

  it("returns 5 for neutral/no tone", () => {
    expect(toneNumberFromPinyin("de")).toBe(5);
    expect(toneNumberFromPinyin("")).toBe(5);
  });
});

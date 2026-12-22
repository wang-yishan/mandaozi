import { describe, expect, it } from "bun:test";

import {
  nextCharacterIndex,
  prevCharacterIndex,
  toWritingCharacters,
} from "./sequence";

describe("writing sequence helpers", () => {
  it("splits text into unicode characters", () => {
    expect(toWritingCharacters("你好")).toEqual(["你", "好"]);
    expect(toWritingCharacters("爱")).toEqual(["爱"]);
    expect(toWritingCharacters("")).toEqual([]);
  });

  it("returns next index until the last character", () => {
    expect(nextCharacterIndex(0, 3)).toBe(1);
    expect(nextCharacterIndex(1, 3)).toBe(2);
    expect(nextCharacterIndex(2, 3)).toBeNull();
  });

  it("returns previous index until the first character", () => {
    expect(prevCharacterIndex(2, 3)).toBe(1);
    expect(prevCharacterIndex(1, 3)).toBe(0);
    expect(prevCharacterIndex(0, 3)).toBeNull();
  });

  it("handles single and empty sequences", () => {
    expect(nextCharacterIndex(0, 1)).toBeNull();
    expect(prevCharacterIndex(0, 1)).toBeNull();
    expect(nextCharacterIndex(0, 0)).toBeNull();
    expect(prevCharacterIndex(0, 0)).toBeNull();
  });
});

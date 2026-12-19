import { describe, expect, it } from "bun:test";
import { normalizeClassCode } from "./code";
import { assertClassEditable, canArchiveClass, canEditClass } from "./lifecycle";

describe("classes domain", () => {
  it("normalizes class code", () => {
    expect(normalizeClassCode("  hsk-1a ")).toBe("HSK-1A");
  });

  it("guards archived class edits", () => {
    expect(canEditClass("active")).toBe(true);
    expect(canEditClass("archived")).toBe(false);
    expect(canArchiveClass("archived")).toBe(false);
    expect(() => assertClassEditable("archived")).toThrow(
      "Archived class cannot be edited",
    );
  });
});

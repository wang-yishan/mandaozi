import { describe, expect, it } from "bun:test";

import { isSafeSourceHref, toSafeSourceHref } from "./source-href";

describe("mastery source href", () => {
  it("allows internal absolute paths", () => {
    expect(isSafeSourceHref("/dashboard/practice")).toBe(true);
    expect(toSafeSourceHref("/dashboard/practice")).toBe("/dashboard/practice");
  });

  it("rejects external or unsafe values", () => {
    expect(isSafeSourceHref("https://evil.com")).toBe(false);
    expect(isSafeSourceHref("//evil.com")).toBe(false);
    expect(isSafeSourceHref("")).toBe(false);
    expect(isSafeSourceHref(null)).toBe(false);
    expect(toSafeSourceHref("javascript:alert(1)")).toBeUndefined();
  });
});

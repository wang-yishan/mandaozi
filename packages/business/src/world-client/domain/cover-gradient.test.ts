import { describe, expect, it } from "bun:test";

import {
  composeCoverGradient,
  coverGradientToStyle,
  DEFAULT_COVER_GRADIENT_STRING,
  parseCoverGradient,
} from "./cover-gradient";

describe("cover-gradient", () => {
  it("parses and composes default gradient", () => {
    const parsed = parseCoverGradient(DEFAULT_COVER_GRADIENT_STRING);
    expect(composeCoverGradient(parsed)).toBe(DEFAULT_COVER_GRADIENT_STRING);
  });

  it("builds inline gradient style", () => {
    const style = coverGradientToStyle(DEFAULT_COVER_GRADIENT_STRING);
    expect(style.backgroundImage).toContain("linear-gradient");
    expect(style.backgroundImage).toContain("rgba(");
  });
});

import { describe, expect, it } from "bun:test";

import { getP3PlaceholderMeta, P3_PLACEHOLDERS } from "./p3";

describe("catalog p3 metadata", () => {
  it("exposes known placeholders", () => {
    expect(P3_PLACEHOLDERS).toHaveLength(3);
    expect(getP3PlaceholderMeta("p3-world-journey")?.source).toBe("#10");
    expect(getP3PlaceholderMeta("missing")).toBeUndefined();
  });
});

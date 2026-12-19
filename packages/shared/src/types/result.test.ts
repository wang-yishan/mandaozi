import { describe, expect, it } from "bun:test";

import { err, ok } from "./result";

describe("result helpers", () => {
  it("creates ok result", () => {
    const value = ok({ id: "1" });
    expect(value).toEqual({ ok: true, value: { id: "1" } });
  });

  it("creates err result", () => {
    const value = err("boom");
    expect(value).toEqual({ ok: false, error: "boom" });
  });
});

import { describe, expect, it } from "bun:test";
import { setClassMaterialStatus } from "./set-material-status";

describe("setClassMaterialStatus", () => {
  it("delegates to port", async () => {
    const calls: unknown[] = [];
    const r = await setClassMaterialStatus(
      { async setMaterialStatus(id, status) { calls.push([id, status]); return { ok: true }; } },
      { materialId: "m1", status: "published" },
    );
    expect(r).toEqual({ ok: true });
    expect(calls).toEqual([["m1", "published"]]);
  });
});

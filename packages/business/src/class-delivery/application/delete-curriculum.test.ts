import { describe, expect, it } from "bun:test";
import { deleteCurriculumRecord } from "./delete-curriculum";

describe("deleteCurriculumRecord", () => {
  it("delegates to port", async () => {
    const calls: string[] = [];
    const r = await deleteCurriculumRecord(
      { async deleteCurriculum(id) { calls.push(id); return { ok: true }; } },
      { id: "cur1" },
    );
    expect(r).toEqual({ ok: true });
    expect(calls).toEqual(["cur1"]);
  });
});

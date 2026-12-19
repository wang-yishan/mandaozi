import { describe, expect, it } from "bun:test";
import { createCurriculumRecord, updateCurriculumRecord } from "./manage-curriculum";

describe("curriculum use cases", () => {
  it("creates curriculum via port", async () => {
    const calls: unknown[] = [];
    const r = await createCurriculumRecord(
      { async createCurriculum(cmd, adminId) { calls.push([cmd, adminId]); return { id: "cur1" }; } },
      { name: "C1", description: "", status: "draft", adminId: "admin1" } as any,
    );
    expect(r).toEqual({ id: "cur1" });
  });

  it("updates curriculum via port", async () => {
    const calls: unknown[] = [];
    await updateCurriculumRecord(
      { async updateCurriculum(id, cmd) { calls.push([id, cmd]); return { ok: true }; } },
      { id: "cur1", data: { name: "C1", description: "", status: "active" } as any },
    );
    expect((calls[0] as any)[0]).toBe("cur1");
  });
});

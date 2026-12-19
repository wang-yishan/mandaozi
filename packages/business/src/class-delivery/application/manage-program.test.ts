import { describe, expect, it } from "bun:test";
import { createProgramRecord, updateProgramRecord } from "./manage-program";

describe("program use cases", () => {
  it("creates program via port", async () => {
    const calls: unknown[] = [];
    const r = await createProgramRecord(
      { async createProgram(cmd, adminId) { calls.push([cmd, adminId]); return { id: "p1" }; } },
      { name: "HSK", code: "hsk", description: "", status: "draft", adminId: "admin1" } as any,
    );
    expect(r).toEqual({ id: "p1" });
    expect((calls[0] as any)[1]).toBe("admin1");
  });

  it("updates program via port", async () => {
    const calls: unknown[] = [];
    await updateProgramRecord(
      { async updateProgram(id, cmd) { calls.push([id, cmd]); return { ok: true }; } },
      { id: "p1", data: { name: "HSK", code: "hsk", description: "", status: "active" } as any },
    );
    expect((calls[0] as any)[0]).toBe("p1");
  });
});

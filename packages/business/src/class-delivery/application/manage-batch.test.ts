import { describe, expect, it } from "bun:test";
import { createBatchRecord, updateBatchRecord } from "./manage-batch";

describe("batch use cases", () => {
  it("creates batch via port", async () => {
    const calls: unknown[] = [];
    const r = await createBatchRecord(
      { async createBatch(cmd, adminId) { calls.push([cmd, adminId]); return { id: "b1" }; } },
      { programId: "p1", name: "Batch 1", code: "b1", status: "draft", adminId: "admin1" } as any,
    );
    expect(r).toEqual({ id: "b1" });
  });

  it("updates batch via port", async () => {
    const calls: unknown[] = [];
    await updateBatchRecord(
      { async updateBatch(id, cmd) { calls.push([id, cmd]); return { ok: true }; } },
      { id: "b1", data: { programId: "p1", name: "Batch 1", code: "b1", status: "active" } as any },
    );
    expect((calls[0] as any)[0]).toBe("b1");
  });
});

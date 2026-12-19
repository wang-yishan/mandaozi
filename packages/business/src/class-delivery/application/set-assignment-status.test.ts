import { describe, expect, it } from "bun:test";
import { setClassAssignmentStatus } from "./set-assignment-status";

describe("setClassAssignmentStatus", () => {
  it("delegates to port", async () => {
    const calls: unknown[] = [];
    const r = await setClassAssignmentStatus(
      { async setAssignmentStatus(id, status) { calls.push([id, status]); return { ok: true }; } },
      { assignmentId: "a1", status: "published" },
    );
    expect(r).toEqual({ ok: true });
    expect(calls).toEqual([["a1", "published"]]);
  });
});

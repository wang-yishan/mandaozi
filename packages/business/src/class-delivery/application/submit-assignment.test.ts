import { describe, expect, it } from "bun:test";
import { submitClassAssignment } from "./submit-assignment";

describe("submitClassAssignment", () => {
  it("builds command and delegates to port", async () => {
    const calls: unknown[] = [];
    const r = await submitClassAssignment(
      { async submitAssignment(command) { calls.push(command); return { ok: true }; } },
      { assignmentId: "a1", content: "my answer", fileUrl: null, userId: "u1" },
    );
    expect(r).toEqual({ ok: true });
    expect(calls[0]).toMatchObject({ assignmentId: "a1", userId: "u1", content: "my answer" });
  });
});

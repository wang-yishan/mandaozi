import { describe, expect, it } from "bun:test";
import { changeEnrollmentStatus } from "./change-enrollment-status";

describe("changeEnrollmentStatus", () => {
  it("builds domain patch and delegates to writer", async () => {
    let captured: unknown;
    const result = await changeEnrollmentStatus(
      {
        async applyStatusPatch(enrollmentId, patch) {
          captured = { enrollmentId, patch };
          return { ok: true };
        },
      },
      {
        enrollmentId: "e1",
        status: "active",
        adminId: "admin1",
        now: new Date("2026-01-01T00:00:00Z"),
      },
    );

    expect(result).toEqual({ ok: true });
    expect(captured).toEqual({
      enrollmentId: "e1",
      patch: {
        status: "active",
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        activatedAt: new Date("2026-01-01T00:00:00Z"),
        accessGrantedAt: new Date("2026-01-01T00:00:00Z"),
        assignedBy: "admin1",
      },
    });
  });
});

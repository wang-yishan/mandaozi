import { describe, expect, it } from "bun:test";
import type { EnrollmentStatusPatch } from "../domain/lifecycle";
import {
  activateEnrollment,
  grantEnrollmentAccess,
} from "./enrollment-lifecycle";

describe("enrollment lifecycle use-cases", () => {
  it("activateEnrollment preserves existing behavior (no accessGrantedAt)", async () => {
    let captured: { id: string; patch: EnrollmentStatusPatch } | undefined;
    await activateEnrollment(
      {
        async applyStatusPatch(id, patch) {
          captured = { id, patch };
        },
      },
      {
        enrollmentId: "e1",
        adminId: "a1",
        now: new Date("2026-01-01T00:00:00Z"),
      },
    );
    expect(captured).toEqual({
      id: "e1",
      patch: {
        status: "active",
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        activatedAt: new Date("2026-01-01T00:00:00Z"),
        assignedBy: "a1",
      },
    });
  });

  it("grantEnrollmentAccess grants access", async () => {
    let captured: { id: string; patch: EnrollmentStatusPatch } | undefined;
    await grantEnrollmentAccess(
      {
        async applyStatusPatch(id, patch) {
          captured = { id, patch };
        },
      },
      {
        enrollmentId: "e1",
        adminId: "a1",
        now: new Date("2026-01-01T00:00:00Z"),
      },
    );
    expect(captured?.patch.accessGrantedAt).toEqual(
      new Date("2026-01-01T00:00:00Z"),
    );
    expect(captured?.patch.status).toBe("active");
  });
});

import { describe, expect, it } from "bun:test";
import { hasActiveEnrollmentAccess } from "./access";

describe("hasActiveEnrollmentAccess", () => {
  it("returns true only when reader returns an active granted record", async () => {
    const ok = await hasActiveEnrollmentAccess(
      {
        async getAccessRecord() {
          return { status: "active", accessGrantedAt: new Date() };
        },
      },
      "u1",
      "c1",
    );
    expect(ok).toBe(true);

    const denied = await hasActiveEnrollmentAccess(
      {
        async getAccessRecord() {
          return { status: "pending", accessGrantedAt: null };
        },
      },
      "u1",
      "c1",
    );
    expect(denied).toBe(false);
  });
});

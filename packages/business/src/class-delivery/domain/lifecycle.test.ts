import { describe, expect, it } from "bun:test";
import {
  buildEnrollmentStatusPatch,
  buildInitialEnrollmentTimestamps,
  canAccessClassContent,
  normalizeEnrollmentStatus,
} from "./lifecycle";

describe("class-delivery enrollment lifecycle", () => {
  it("grants content access only for active enrollment with accessGrantedAt", () => {
    expect(canAccessClassContent(null)).toBe(false);
    expect(
      canAccessClassContent({ status: "active", accessGrantedAt: null }),
    ).toBe(false);
    expect(
      canAccessClassContent({
        status: "active",
        accessGrantedAt: new Date("2026-01-01T00:00:00Z"),
      }),
    ).toBe(true);
    expect(
      canAccessClassContent({
        status: "pending",
        accessGrantedAt: new Date("2026-01-01T00:00:00Z"),
      }),
    ).toBe(false);
  });

  it("builds status transition patch", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(
      buildEnrollmentStatusPatch({ status: "active", now, adminId: "a1" }),
    ).toEqual({
      status: "active",
      updatedAt: now,
      activatedAt: now,
      accessGrantedAt: now,
      assignedBy: "a1",
    });
    expect(buildEnrollmentStatusPatch({ status: "completed", now })).toEqual({
      status: "completed",
      updatedAt: now,
      completedAt: now,
    });
    expect(buildEnrollmentStatusPatch({ status: "dropped", now })).toEqual({
      status: "dropped",
      updatedAt: now,
      accessGrantedAt: null,
    });
  });

  it("builds initial timestamps for new enrollment", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(
      buildInitialEnrollmentTimestamps({ status: "pending", now }),
    ).toEqual({
      activatedAt: null,
      accessGrantedAt: null,
      completedAt: null,
    });
    expect(buildInitialEnrollmentTimestamps({ status: "active", now })).toEqual(
      {
        activatedAt: now,
        accessGrantedAt: now,
        completedAt: null,
      },
    );
  });

  it("normalizes missing status to pending", () => {
    expect(normalizeEnrollmentStatus(undefined)).toBe("pending");
    expect(normalizeEnrollmentStatus(null)).toBe("pending");
    expect(normalizeEnrollmentStatus("active")).toBe("active");
  });
});

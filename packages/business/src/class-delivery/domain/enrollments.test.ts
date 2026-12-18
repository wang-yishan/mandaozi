import { describe, expect, it } from "bun:test";
import { buildEnrollmentCreateCommand } from "./enrollments";

describe("buildEnrollmentCreateCommand", () => {
  it("builds pending enrollment with normalized defaults", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const cmd = buildEnrollmentCreateCommand({
      id: "enr_1",
      classId: "c1",
      studentType: "user",
      userId: "u1",
      studentName: "A",
      adminId: "admin1",
      now,
    });
    expect(cmd.status).toBe("pending");
    expect(cmd.accessGrantedAt).toBeNull();
    expect(cmd.assignedBy).toBe("admin1");
    expect(cmd.enrolledAt).toEqual(now);
  });

  it("builds active enrollment with access timestamps", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const cmd = buildEnrollmentCreateCommand({
      id: "enr_1",
      classId: "c1",
      studentType: "user",
      userId: "u1",
      studentName: "A",
      status: "active",
      adminId: "admin1",
      now,
    });
    expect(cmd.status).toBe("active");
    expect(cmd.activatedAt).toEqual(now);
    expect(cmd.accessGrantedAt).toEqual(now);
  });
});

import { describe, expect, it } from "bun:test";
import {
  buildBackfilledEnrollmentRow,
  buildEnrollmentCreateCommand,
} from "./enrollments";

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

describe("buildBackfilledEnrollmentRow", () => {
  it("maps legacy student to active enrollment with preserved timestamps", () => {
    const now = new Date("2026-02-01T00:00:00Z");
    const row = buildBackfilledEnrollmentRow({
      id: "enr_2",
      now,
      student: {
        classId: "c1",
        studentType: "user",
        userId: "u1",
        studentName: "A",
        studentPhone: "p",
        studentEmail: "e@x.com",
        assignedByAdminId: "admin1",
        createdAt: "2026-01-15T00:00:00Z",
      },
    });
    expect(row.status).toBe("active");
    expect(row.enrolledAt).toEqual(new Date("2026-01-15T00:00:00Z"));
    expect(row.activatedAt).toEqual(new Date("2026-01-15T00:00:00Z"));
    expect(row.accessGrantedAt).toEqual(new Date("2026-01-15T00:00:00Z"));
    expect(row.createdAt).toEqual(new Date("2026-01-15T00:00:00Z"));
    expect(row.updatedAt).toEqual(now);
    expect(row.assignedBy).toBe("admin1");
  });
});

import { describe, expect, it } from "bun:test";
import {
  buildAttendanceMarkCommand,
  buildAttendancePatch,
  buildAttendanceRow,
} from "./attendance";

describe("buildAttendanceMarkCommand", () => {
  it("builds command with marker", () => {
    expect(
      buildAttendanceMarkCommand({
        sessionId: "s1",
        enrollmentId: "e1",
        status: "present",
        notes: "ok",
        markedBy: "admin1",
      }),
    ).toEqual({
      sessionId: "s1",
      enrollmentId: "e1",
      status: "present",
      notes: "ok",
      markedBy: "admin1",
    });
  });
});

describe("attendance row builders", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("builds row with default notes and checkedInAt", () => {
    const row = buildAttendanceRow({
      id: "att1",
      sessionId: "s1",
      enrollmentId: "e1",
      status: "late",
      markedBy: "admin1",
      now,
    });
    expect(row.notes).toBe("");
    expect(row.status).toBe("late");
    expect(row.checkedInAt).toEqual(now);
    expect(row.updatedAt).toEqual(now);
  });

  it("builds patch with null checkedInAt for absent", () => {
    expect(
      buildAttendancePatch({
        sessionId: "s1",
        enrollmentId: "e1",
        status: "absent",
        notes: "no show",
        markedBy: "admin1",
        now,
      }),
    ).toEqual({
      status: "absent",
      notes: "no show",
      markedBy: "admin1",
      checkedInAt: null,
      updatedAt: now,
    });
  });
});

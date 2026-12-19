import { describe, expect, it } from "bun:test";
import { markClassAttendance } from "./mark-attendance";

describe("markClassAttendance", () => {
  it("builds command and delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await markClassAttendance(
      {
        async markAttendance(command) {
          calls.push(command);
          return { ok: true };
        },
      },
      {
        sessionId: "s1",
        enrollmentId: "e1",
        status: "present",
        notes: "on time",
        markedBy: "admin1",
      },
    );

    expect(result).toEqual({ ok: true });
    expect(calls).toEqual([
      {
        sessionId: "s1",
        enrollmentId: "e1",
        status: "present",
        notes: "on time",
        markedBy: "admin1",
      },
    ]);
  });
});

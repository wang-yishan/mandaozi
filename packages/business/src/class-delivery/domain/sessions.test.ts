import { describe, expect, it } from "bun:test";
import { buildScheduleRow, buildSessionRow } from "./sessions";

describe("session/schedule row builders", () => {
  const now = new Date("2026-01-01T00:00:00Z");

  it("builds schedule row defaults", () => {
    const row = buildScheduleRow({
      id: "sch1",
      classId: "c1",
      title: "  Weekly  ",
      now,
    });
    expect(row.title).toBe("Weekly");
    expect(row.timezone).toBe("Asia/Jakarta");
    expect(row.isActive).toBe(true);
  });

  it("builds session row defaults and parses dates", () => {
    const row = buildSessionRow({
      id: "ses1",
      classId: "c1",
      title: " Lesson 1 ",
      startsAt: "2026-01-01T10:00:00Z",
      endsAt: "2026-01-01T11:00:00Z",
      now,
    });
    expect(row.title).toBe("Lesson 1");
    expect(row.status).toBe("scheduled");
    expect(row.notes).toBe("");
    expect(row.startsAt).toEqual(new Date("2026-01-01T10:00:00Z"));
  });
});

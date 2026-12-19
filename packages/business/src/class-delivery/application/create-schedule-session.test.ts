import { describe, expect, it } from "bun:test";
import { createClassSchedule } from "./create-schedule";
import { createClassSession } from "./create-session";

describe("class delivery schedule/session use cases", () => {
  it("delegates schedule creation to port", async () => {
    const calls: unknown[] = [];
    const r = await createClassSchedule(
      { async createSchedule(input) { calls.push(input); return { id: "sch1" }; } },
      { classId: "c1", title: "Weekly" },
    );
    expect(r).toEqual({ id: "sch1" });
    expect(calls).toHaveLength(1);
  });

  it("delegates session creation to port", async () => {
    const calls: unknown[] = [];
    const r = await createClassSession(
      { async createSession(input) { calls.push(input); return { id: "ses1" }; } },
      { classId: "c1", title: "Session 1", startsAt: "2026-01-01T10:00:00Z", endsAt: "2026-01-01T11:00:00Z" },
    );
    expect(r).toEqual({ id: "ses1" });
    expect(calls[0]).toMatchObject({ classId: "c1", title: "Session 1" });
  });
});

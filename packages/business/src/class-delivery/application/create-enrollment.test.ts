import { describe, expect, it } from "bun:test";
import { createClassEnrollment } from "./create-enrollment";

describe("createClassEnrollment", () => {
  it("builds command with id/now and delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await createClassEnrollment(
      {
        ids: { next: (p) => `${p}_1` },
        clock: { now: () => new Date("2026-01-01T00:00:00Z") },
        async createEnrollment(command) { calls.push(command); return command; },
      },
      {
        classId: "c1",
        studentType: "user",
        userId: "u1",
        studentName: "A",
        status: "pending",
        adminId: "admin1",
      },
    );

    expect((result as any).id).toBe("enr_1");
    expect((calls[0] as any).classId).toBe("c1");
    expect((calls[0] as any).assignedBy).toBe("admin1");
  });
});

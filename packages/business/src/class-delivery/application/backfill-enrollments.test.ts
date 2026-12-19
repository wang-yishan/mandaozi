import { describe, expect, it } from "bun:test";
import { backfillClassEnrollments } from "./backfill-enrollments";

describe("backfillClassEnrollments", () => {
  it("inserts missing legacy students as active enrollments and skips existing", async () => {
    const inserted: unknown[] = [];
    const result = await backfillClassEnrollments(
      {
        async listLegacyStudents() {
          return [
            { classId: "c1", studentType: "user", userId: "u1", studentName: "A", createdAt: "2026-01-01T00:00:00Z" },
            { classId: "c1", studentType: "user", userId: "u2", studentName: "B" },
          ];
        },
        async hasEnrollment(input) {
          return input.userId === "u1";
        },
        async insertEnrollment(row) {
          inserted.push(row);
        },
      },
      {
        ids: { next: (p) => `${p}_1` },
        clock: { now: () => new Date("2026-02-01T00:00:00Z") },
      },
    );
    expect(result).toEqual({ scanned: 2, inserted: 1 });
    expect(inserted).toHaveLength(1);
    expect((inserted[0] as any).userId).toBe("u2");
    expect((inserted[0] as any).status).toBe("active");
  });
});

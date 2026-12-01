import { describe, expect, it } from "bun:test";
import { classFormSchema } from "./class.schema";

const valid = {
  name: "HSK 1 Intensive",
  code: "HSK1-B01",
  description: "Desc",
  learningObjectives: "Objectives",
  programDurationValue: 3,
  programDurationUnit: "months" as const,
  startDate: "2026-01-01",
  endDate: "2026-04-01",
  maxStudentCapacity: 20,
  level: "beginner" as const,
  status: "draft" as const,
  instructorIds: ["admin-1"],
  students: [
    {
      studentType: "user" as const,
      userId: "u1",
      intensiveRegistrationId: null,
    },
    {
      studentType: "intensive_registration" as const,
      userId: null,
      intensiveRegistrationId: "ir1",
    },
  ],
};

describe("classFormSchema", () => {
  it("accepts a valid class form", () => {
    const parsed = classFormSchema.parse(valid);
    expect(parsed.code).toBe("HSK1-B01");
    expect(parsed.programDurationValue).toBe(3);
    expect(parsed.students).toHaveLength(2);
  });

  it("rejects invalid class code", () => {
    const result = classFormSchema.safeParse({ ...valid, code: "bad code!" });
    expect(result.success).toBe(false);
  });

  it("rejects end date before start date", () => {
    const result = classFormSchema.safeParse({
      ...valid,
      startDate: "2026-05-01",
      endDate: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-positive capacity and duration", () => {
    expect(
      classFormSchema.safeParse({ ...valid, maxStudentCapacity: 0 }).success,
    ).toBe(false);
    expect(
      classFormSchema.safeParse({ ...valid, programDurationValue: 0 }).success,
    ).toBe(false);
  });

  it("rejects invalid level/status", () => {
    expect(
      classFormSchema.safeParse({ ...valid, level: "expert" }).success,
    ).toBe(false);
    expect(
      classFormSchema.safeParse({ ...valid, status: "archived" }).success,
    ).toBe(false);
  });

  it("validates student source refs", () => {
    expect(
      classFormSchema.safeParse({
        ...valid,
        students: [
          { studentType: "user", userId: null, intensiveRegistrationId: null },
        ],
      }).success,
    ).toBe(false);
    expect(
      classFormSchema.safeParse({
        ...valid,
        students: [
          {
            studentType: "intensive_registration",
            userId: "u1",
            intensiveRegistrationId: "ir1",
          },
        ],
      }).success,
    ).toBe(false);
  });
});

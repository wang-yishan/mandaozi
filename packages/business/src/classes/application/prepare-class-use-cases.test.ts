import { describe, expect, it } from "bun:test";
import type { ClassReaderPort, ClassRecordForPolicy } from "../ports";
import { prepareArchiveClass } from "./prepare-archive-class";
import { prepareCreateClass } from "./prepare-create-class";
import { prepareUpdateClass } from "./prepare-update-class";

function reader(records: ClassRecordForPolicy[], takenCodes: string[] = []): ClassReaderPort {
  return {
    async getById(id) {
      return records.find((r) => r.id === id) ?? null;
    },
    async isCodeTaken(code, excludeClassId) {
      return takenCodes.some((c) => c === code) && !(
        excludeClassId &&
        records.some((r) => r.id === excludeClassId && r.status !== "archived")
      );
    },
  };
}

const baseCommand = {
  name: "  HSK 1  ",
  code: " hsk-1 ",
  programId: null,
  batchId: null,
  curriculumId: null,
  description: "",
  learningObjectives: "",
  programDurationValue: 3,
  programDurationUnit: "months" as const,
  startDate: "2026-01-01",
  endDate: "2026-03-01",
  maxStudentCapacity: 20,
  level: "beginner" as const,
  status: "active" as const,
  instructorIds: [],
  students: [],
};

describe("classes use cases", () => {
  it("prepares archive as no-op when already archived", async () => {
    const result = await prepareArchiveClass(
      reader([{ id: "c1", status: "archived" }]),
      { classId: "c1" },
    );
    expect(result).toEqual({ classId: "c1", shouldArchive: false });
  });

  it("prepares archive when class is active", async () => {
    const result = await prepareArchiveClass(
      reader([{ id: "c1", status: "active" }]),
      { classId: "c1" },
    );
    expect(result.shouldArchive).toBe(true);
  });

  it("normalizes and validates create command", async () => {
    const result = await prepareCreateClass(reader([], []), { command: baseCommand });
    expect(result.command.name).toBe("HSK 1");
    expect(result.command.code).toBe("HSK-1");
  });

  it("rejects duplicate code on create", async () => {
    await expect(
      prepareCreateClass(reader([], ["HSK-1"]), { command: baseCommand }),
    ).rejects.toThrow("Class code already exists");
  });

  it("rejects update for archived class", async () => {
    await expect(
      prepareUpdateClass(reader([{ id: "c1", status: "archived" }], []), {
        classId: "c1",
        command: baseCommand,
      }),
    ).rejects.toThrow("Archived class cannot be edited");
  });

  it("prepares normalized update command", async () => {
    const result = await prepareUpdateClass(
      reader([{ id: "c1", status: "active" }], []),
      { classId: "c1", command: baseCommand },
    );
    expect(result.command.code).toBe("HSK-1");
    expect(result.command.name).toBe("HSK 1");
  });
});

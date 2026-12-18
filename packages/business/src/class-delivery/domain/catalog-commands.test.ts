import { describe, expect, it } from "bun:test";
import {
  buildBatchCommand,
  buildBatchPatch,
  buildBatchRow,
  buildCurriculumCommand,
  buildCurriculumPatch,
  buildCurriculumRow,
  buildProgramCommand,
  buildProgramPatch,
  buildProgramRow,
} from "./catalog-commands";

describe("catalog command builders", () => {
  it("builds program command", () => {
    expect(buildProgramCommand({ name: "P", code: "P1" })).toEqual({
      name: "P",
      code: "P1",
    });
  });
  it("builds batch command", () => {
    expect(
      buildBatchCommand({ programId: "p1", name: "B", code: "B1" }).code,
    ).toBe("B1");
  });
  it("builds curriculum command", () => {
    expect(
      buildCurriculumCommand({ name: "C", contentFormat: "md" }).contentFormat,
    ).toBe("md");
  });
});

describe("program/batch row builders", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("normalizes program row/patch", () => {
    const row = buildProgramRow({
      id: "p1",
      name: " Prog ",
      code: "ab1",
      adminId: "a1",
      now,
    });
    expect(row.code).toBe("AB1");
    expect(row.name).toBe("Prog");
    expect(buildProgramPatch({ name: "X", code: "x1", now }).code).toBe("X1");
  });

  it("normalizes batch row/patch", () => {
    const row = buildBatchRow({
      id: "b1",
      programId: "p1",
      name: " Batch ",
      code: "b1",
      startDate: "2026-02-01T00:00:00Z",
      adminId: "a1",
      now,
    });
    expect(row.code).toBe("B1");
    expect(row.startDate).toEqual(new Date("2026-02-01T00:00:00Z"));
    expect(
      buildBatchPatch({
        programId: "p1",
        name: "B",
        code: "b2",
        now,
      }).code,
    ).toBe("B2");
  });
});

describe("curriculum row builders", () => {
  it("normalizes curriculum row/patch", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const row = buildCurriculumRow({
      id: "c1",
      name: " Cur ",
      adminId: "a1",
      now,
    });
    expect(row.name).toBe("Cur");
    expect(row.contentFormat).toBe("md");
    expect(
      buildCurriculumPatch({ name: "C2", content: "x", now }).content,
    ).toBe("x");
  });
});

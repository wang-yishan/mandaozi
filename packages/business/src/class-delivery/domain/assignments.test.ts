import { describe, expect, it } from "bun:test";
import {
  buildAssignmentCreateCommand,
  buildAssignmentRow,
  buildAssignmentStatusPatch,
} from "./assignments";

describe("buildAssignmentCreateCommand", () => {
  it("attaches creator", () => {
    const cmd = buildAssignmentCreateCommand({
      classId: "c1",
      title: "Homework 1",
      status: "draft",
      createdBy: "admin1",
    });
    expect(cmd.classId).toBe("c1");
    expect(cmd.createdBy).toBe("admin1");
    expect(cmd.status).toBe("draft");
  });
});

describe("buildAssignmentRow", () => {
  it("normalizes assignment row", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const row = buildAssignmentRow({
      id: "asn1",
      classId: "c1",
      title: "  HW  ",
      instructions: undefined,
      dueAt: "2026-02-01T00:00:00Z",
      status: undefined,
      createdBy: "admin1",
      now,
    });
    expect(row.title).toBe("HW");
    expect(row.instructions).toBe("");
    expect(row.status).toBe("draft");
    expect(row.dueAt).toEqual(new Date("2026-02-01T00:00:00Z"));
  });
});

describe("buildAssignmentStatusPatch", () => {
  it("builds status patch", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    expect(buildAssignmentStatusPatch({ status: "published", now })).toEqual({
      status: "published",
      updatedAt: now,
    });
  });
});

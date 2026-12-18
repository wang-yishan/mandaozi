import { describe, expect, it } from "bun:test";
import {
  buildClassAssessmentCommand,
  buildClassAssessmentRow,
} from "./class-assessments";

describe("buildClassAssessmentCommand", () => {
  it("maps assessment create input", () => {
    expect(
      buildClassAssessmentCommand({
        classId: "c1",
        title: "Quiz 1",
        type: "quiz",
        maxScore: 100,
        weight: 1,
        status: "draft",
      }),
    ).toEqual({
      classId: "c1",
      title: "Quiz 1",
      type: "quiz",
      maxScore: 100,
      weight: 1,
      status: "draft",
    });
  });
});

describe("buildClassAssessmentRow", () => {
  it("normalizes defaults", () => {
    const row = buildClassAssessmentRow({
      id: "a1",
      classId: "c1",
      title: "  Quiz 1  ",
      now: new Date("2026-01-01T00:00:00Z"),
    });
    expect(row.title).toBe("Quiz 1");
    expect(row.type).toBe("quiz");
    expect(row.maxScore).toBe(100);
    expect(row.weight).toBe(1);
    expect(row.status).toBe("draft");
  });
});

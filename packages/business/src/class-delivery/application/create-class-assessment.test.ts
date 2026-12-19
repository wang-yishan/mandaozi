import { describe, expect, it } from "bun:test";
import { createClassAssessmentRecord } from "./create-class-assessment";

describe("createClassAssessmentRecord", () => {
  it("builds command and delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await createClassAssessmentRecord(
      {
        async createClassAssessment(command) {
          calls.push(command);
          return { id: "ca1" };
        },
      },
      {
        classId: "c1",
        title: "Quiz 1",
        type: "quiz",
        maxScore: 100,
        weight: 1,
        status: "draft",
      },
    );

    expect(result).toEqual({ id: "ca1" });
    expect(calls).toEqual([
      {
        classId: "c1",
        title: "Quiz 1",
        type: "quiz",
        maxScore: 100,
        weight: 1,
        status: "draft",
      },
    ]);
  });
});

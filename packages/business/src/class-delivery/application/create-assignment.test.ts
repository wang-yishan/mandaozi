import { describe, expect, it } from "bun:test";
import { createClassAssignment } from "./create-assignment";

describe("createClassAssignment", () => {
  it("builds command and delegates to port", async () => {
    const calls: unknown[] = [];
    const result = await createClassAssignment(
      {
        async createAssignment(command) {
          calls.push(command);
          return { id: "as1" };
        },
      },
      {
        classId: "c1",
        lessonId: "l1",
        title: "Homework 1",
        instructions: "Do it",
        status: "draft",
        createdBy: "admin1",
      },
    );

    expect(result).toEqual({ id: "as1" });
    expect(calls[0]).toMatchObject({
      classId: "c1",
      lessonId: "l1",
      title: "Homework 1",
      instructions: "Do it",
      status: "draft",
      createdBy: "admin1",
    });
  });
});

import { describe, expect, it } from "bun:test";

import {
  buildIncorrectAnswers,
  createLessonProgress,
  updateLessonProgress,
} from "./progress";

describe("practice-pinyin-zhuyin progress", () => {
  it("creates default lesson progress", () => {
    expect(createLessonProgress()).toEqual({
      status: "not-started",
      bestScore: 0,
      lastScore: 0,
      accuracy: 0,
      attempts: 0,
      mastery: "new",
      incorrectExerciseIds: [],
    });
  });

  it("updates progress with injected clock", () => {
    const next = updateLessonProgress(
      undefined,
      80,
      80,
      ["ex-2"],
      () => "2026-01-01T00:00:00.000Z",
    );
    expect(next.status).toBe("completed");
    expect(next.completedAt).toBe("2026-01-01T00:00:00.000Z");
    expect(next.mastery).toBe("review");
    expect(next.attempts).toBe(1);
  });

  it("builds incorrect answers deterministically with deps", () => {
    const items = buildIncorrectAnswers(
      {
        scope: "pinyin",
        lessonId: "l1",
        incorrectExerciseIds: ["ex-2"],
        answerTextByExercise: { "ex-2": "p" },
        promptByExercise: { "ex-2": "Pick b" },
        correctByExercise: { "ex-2": "b" },
      },
      { now: () => "2026-01-01T00:00:00.000Z", createId: () => "abc" },
    );
    expect(items).toEqual([
      {
        id: "l1:ex-2:2026-01-01T00:00:00.000Z:abc",
        scope: "pinyin",
        lessonId: "l1",
        exerciseId: "ex-2",
        prompt: "Pick b",
        correctAnswer: "b",
        userAnswer: "p",
        createdAt: "2026-01-01T00:00:00.000Z",
        resolved: false,
      },
    ]);
  });
});

import { describe, expect, it } from "bun:test";

import type { Exercise } from "../types";
import {
  checkBuild,
  checkChoice,
  checkMatching,
  isExerciseCorrect,
  masteryFromAccuracy,
  normalizeAnswer,
  scoreExercises,
  xpForResult,
} from "./engine";

const choiceExercise: Exercise = {
  id: "ex-1",
  scope: "pinyin",
  lessonId: "lesson-1",
  type: "recognition",
  prompt: "Pick b",
  promptId: "pick-b",
  correctChoice: "b",
  explanation: "",
  explanationId: "",
};

describe("practice-pinyin-zhuyin engine", () => {
  it("normalizes answers", () => {
    expect(normalizeAnswer("  Ni3   Hao3 ")).toBe("ni3 hao3");
  });

  it("checks choice answers", () => {
    expect(checkChoice(choiceExercise, "B")).toBe(true);
    expect(checkChoice(choiceExercise, "p")).toBe(false);
  });

  it("checks matching pairs independent of order", () => {
    const ex: Exercise = {
      ...choiceExercise,
      type: "matching",
      pairs: [
        { left: "b", right: "ㄅ" },
        { left: "p", right: "ㄆ" },
      ],
    };
    expect(
      checkMatching(ex, [
        { left: "p", right: "ㄆ" },
        { left: "b", right: "ㄅ" },
      ]),
    ).toBe(true);
  });

  it("checks syllable build answers", () => {
    const ex: Exercise = {
      ...choiceExercise,
      type: "syllable-build",
      build: {
        initialOptions: ["n", "l"],
        finalOptions: ["i"],
        toneOptions: ["3"],
        answer: {
          initial: "n",
          final: "i",
          tone: "3",
          resultPinyin: "nǐ",
          resultZhuyin: "ㄋㄧˇ",
        },
      },
    };
    expect(checkBuild(ex, { initial: "n", final: "i", tone: "3" })).toBe(true);
    expect(checkBuild(ex, { initial: "l", final: "i", tone: "3" })).toBe(false);
  });

  it("scores exercises and returns incorrect ids", () => {
    const result = scoreExercises(
      ["ex-1", "ex-2"],
      { "ex-1": "b", "ex-2": "x" },
      {
        "ex-1": choiceExercise,
        "ex-2": { ...choiceExercise, id: "ex-2", correctChoice: "p" },
      },
    );
    expect(result).toEqual({
      correct: 1,
      total: 2,
      accuracy: 50,
      incorrectIds: ["ex-2"],
    });
  });

  it("derives mastery and xp", () => {
    expect(masteryFromAccuracy(0, 0)).toBe("new");
    expect(masteryFromAccuracy(70, 1)).toBe("review");
    expect(masteryFromAccuracy(95, 2)).toBe("mastered");
    expect(xpForResult(95, 100)).toBe(100);
    expect(xpForResult(70, 100)).toBe(75);
  });

  it("treats sound-compare selection as completion unless correctChoice exists", () => {
    const ex: Exercise = {
      ...choiceExercise,
      type: "sound-compare",
      correctChoice: undefined,
    };
    expect(isExerciseCorrect(ex, "heard")).toBe(true);
  });
});

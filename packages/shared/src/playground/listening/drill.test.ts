import { describe, expect, it } from "bun:test";

import {
  advanceQuestion,
  createDrillState,
  getFeedback,
  isComplete,
  newRound,
  selectAnswer,
} from "./drill";

const q = {
  char: "你",
  meaningKey: "m.you",
  options: ["你", "我", "他", "好"],
  answerIndex: 0,
};

describe("listening drill state machine", () => {
  it("scores a correct answer", () => {
    const s1 = selectAnswer(createDrillState(1), q, "你");
    expect(s1.selected).toBe("你");
    expect(s1.correctCount).toBe(1);
    expect(s1.answeredCount).toBe(1);
    expect(getFeedback(s1, q)).toBe("correct");
  });

  it("scores an incorrect answer and is idempotent", () => {
    const s1 = selectAnswer(createDrillState(1), q, "我");
    const s2 = selectAnswer(s1, q, "你"); // should not change
    expect(s2).toEqual(s1);
    expect(getFeedback(s1, q)).toBe("incorrect");
  });

  it("advances only after answer and resets selection", () => {
    const s0 = createDrillState(1);
    expect(advanceQuestion(s0).index).toBe(0);
    const s1 = selectAnswer(s0, q, "你");
    const s2 = advanceQuestion(s1);
    expect(s2.index).toBe(1);
    expect(s2.selected).toBeNull();
  });

  it("starts a new round with incremented seed", () => {
    const s1 = selectAnswer(createDrillState(3), q, "你");
    const s2 = newRound(s1);
    expect(s2.seed).toBe(4);
    expect(s2.index).toBe(0);
    expect(s2.correctCount).toBe(0);
  });

  it("detects completion", () => {
    expect(isComplete(0, 3)).toBe(false);
    expect(isComplete(3, 3)).toBe(true);
  });
});

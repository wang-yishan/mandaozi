import { describe, expect, it } from "bun:test";
import { buildHsk1MockExam, HSK1_EXAM_DURATION_SECONDS } from "../data/hsk1-mock-exam";
import { HSK1_WORD_COUNT } from "../data/hsk1-required-words";
import {
  answerExam,
  createExamState,
  examAnsweredCount,
  examScorePercent,
  examSectionScore,
  formatDuration,
  startExam,
  submitExam,
  tickExam,
} from "./exam";

describe("exam state", () => {
  const questions = buildHsk1MockExam(1, "en");
  const duration = HSK1_EXAM_DURATION_SECONDS;

  it("uses the full 300-word pool and builds a balanced 30-question exam", () => {
    expect(HSK1_WORD_COUNT).toBe(300);
    expect(questions.length).toBe(30);
    expect(questions.filter((q) => q.section === "listening").length).toBe(10);
    expect(questions.filter((q) => q.section === "reading").length).toBe(10);
    expect(questions.filter((q) => q.section === "writing").length).toBe(10);
    for (const q of questions) {
      expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
    }
    // no duplicate question ids
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  });

  it("reshuffles with a different seed", () => {
    const other = buildHsk1MockExam(2, "en");
    const a = questions.map((q) => q.correctOptionId).join(",");
    const b = other.map((q) => q.correctOptionId).join(",");
    expect(a === b).toBe(false);
  });

  it("starts idle then running", () => {
    const idle = createExamState(duration);
    expect(idle.status).toBe("idle");
    const running = startExam(idle, duration);
    expect(running.status).toBe("running");
    expect(running.remainingSeconds).toBe(duration);
  });

  it("does not answer when idle", () => {
    const idle = createExamState(duration);
    const answered = answerExam(idle, questions[0]!.id, questions[0]!.correctOptionId);
    expect(answered.answers).toEqual({});
  });

  it("records answers while running", () => {
    let state = startExam(createExamState(duration), duration);
    state = answerExam(state, questions[0]!.id, questions[0]!.correctOptionId);
    expect(state.answers[questions[0]!.id]).toBe(questions[0]!.correctOptionId);
    expect(examAnsweredCount(state)).toBe(1);
  });

  it("ticks down and auto-submits at zero", () => {
    let state = startExam(createExamState(2), 2);
    state = tickExam(state);
    expect(state.remainingSeconds).toBe(1);
    expect(state.status).toBe("running");
    state = tickExam(state);
    expect(state.remainingSeconds).toBe(0);
    expect(state.status).toBe("submitted");
    expect(state.autoSubmitted).toBe(true);
  });

  it("submits manually", () => {
    let state = startExam(createExamState(duration), duration);
    state = answerExam(state, questions[0]!.id, questions[0]!.correctOptionId);
    const submitted = submitExam(state);
    expect(submitted.status).toBe("submitted");
    expect(submitted.autoSubmitted).toBe(false);
  });

  it("locks answers after submit", () => {
    let state = startExam(createExamState(duration), duration);
    state = submitExam(state);
    const after = answerExam(state, questions[0]!.id, questions[0]!.correctOptionId);
    expect(after.answers).toEqual({});
  });

  it("computes score percent", () => {
    let state = startExam(createExamState(duration), duration);
    for (const q of questions) {
      state = answerExam(state, q.id, q.correctOptionId);
    }
    state = submitExam(state);
    expect(examScorePercent(questions, state)).toBe(100);
  });

  it("computes section score", () => {
    let state = startExam(createExamState(duration), duration);
    const listening = questions.filter((q) => q.section === "listening");
    for (const q of listening) {
      state = answerExam(state, q.id, q.correctOptionId);
    }
    state = submitExam(state);
    expect(examSectionScore(questions, state, "listening")).toEqual({
      correct: 10,
      total: 10,
    });
    expect(examSectionScore(questions, state, "reading").correct).toBe(0);
  });

  it("formats duration", () => {
    expect(formatDuration(900)).toBe("15:00");
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(0)).toBe("00:00");
  });
});

import { describe, expect, it } from "bun:test";
import { buildListeningQuestions, getHsk1BatchCount } from "../data/hsk1-exercises";
import { HSK1_REQUIRED_WORDS, HSK1_WORD_COUNT } from "../data/hsk1-required-words";
import {
  answerListening,
  createListeningState,
  currentListeningQuestion,
  isListeningAnswered,
  isListeningComplete,
  isListeningCorrect,
  listeningScore,
  nextListening,
} from "./listening";

describe("listening drill state", () => {
  const questions = buildListeningQuestions(1, 0);

  it("builds a full batch from the 300-word HSK 1 list", () => {
    expect(HSK1_WORD_COUNT).toBe(300);
    expect(getHsk1BatchCount()).toBe(6);
    expect(questions.length).toBe(50);
    for (const q of questions) {
      expect(q.options.length).toBe(4);
      expect(q.options.some((o) => o.hanzi === q.hanzi)).toBe(true);
    }
  });

  it("covers every HSK 1 word across all batches", () => {
    const all = Array.from({ length: getHsk1BatchCount() }, (_, i) => buildListeningQuestions(1, i)).flat();
    const ids = new Set(all.map((q) => q.wordId));
    for (const w of HSK1_REQUIRED_WORDS) expect(ids.has(w.id)).toBe(true);
    expect(ids.size).toBe(300);
  });

  it("starts unanswered at index 0", () => {
    const state = createListeningState();
    expect(state.index).toBe(0);
    expect(isListeningAnswered(state)).toBe(false);
    expect(currentListeningQuestion(questions, state)?.id).toBe(questions[0]!.id);
  });

  it("records a correct answer", () => {
    const q = questions[0]!;
    const state = answerListening(createListeningState(), q, q.hanzi);
    expect(isListeningAnswered(state)).toBe(true);
    expect(isListeningCorrect(q, state)).toBe(true);
    expect(listeningScore(state)).toEqual({ correct: 1, total: 1 });
  });

  it("records an incorrect answer", () => {
    const q = questions[0]!;
    const wrong = q.options.find((o) => o.hanzi !== q.hanzi)!.hanzi;
    const state = answerListening(createListeningState(), q, wrong);
    expect(isListeningCorrect(q, state)).toBe(false);
    expect(listeningScore(state)).toEqual({ correct: 0, total: 1 });
  });

  it("does not allow double answer", () => {
    const q = questions[0]!;
    const wrong = q.options.find((o) => o.hanzi !== q.hanzi)!.hanzi;
    const once = answerListening(createListeningState(), q, q.hanzi);
    const twice = answerListening(once, q, wrong);
    expect(twice).toEqual(once);
  });

  it("advances only after answering", () => {
    const q = questions[0]!;
    const fresh = createListeningState();
    expect(nextListening(fresh)).toEqual(fresh);
    const answered = answerListening(fresh, q, q.hanzi);
    const next = nextListening(answered);
    expect(next.index).toBe(1);
    expect(next.selectedHanzi).toBeNull();
    expect(next.answers.length).toBe(1);
  });

  it("completes when index passes total", () => {
    let state = createListeningState();
    for (const q of questions) {
      state = answerListening(state, q, q.hanzi);
      state = nextListening(state);
    }
    expect(isListeningComplete(state, questions.length)).toBe(true);
    expect(listeningScore(state)).toEqual({
      correct: questions.length,
      total: questions.length,
    });
  });
});

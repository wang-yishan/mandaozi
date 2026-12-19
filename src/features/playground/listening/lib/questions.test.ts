import { describe, expect, it } from "bun:test";

import { HANZI_CATEGORIES } from "../../shared/data/hanzi-vocab";
import { buildListeningQuestions } from "./questions";

const ITEMS = HANZI_CATEGORIES.flatMap((category) => category.items);

describe("buildListeningQuestions", () => {
  it("builds one question per item with 4 unique options and correct answer", () => {
    const questions = buildListeningQuestions(ITEMS, 42);
    expect(questions.length).toBe(ITEMS.length);

    for (const q of questions) {
      expect(q.options.length).toBe(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.char);
      expect(q.options[q.answerIndex]).toBe(q.char);
    }
  });

  it("is deterministic for the same seed", () => {
    const a = buildListeningQuestions(ITEMS, 7);
    const b = buildListeningQuestions(ITEMS, 7);
    expect(a).toEqual(b);
  });

  it("changes order/options for a different seed (usually)", () => {
    const a = buildListeningQuestions(ITEMS, 1);
    const b = buildListeningQuestions(ITEMS, 2);
    // At least one of order or options should differ.
    const same = JSON.stringify(a) === JSON.stringify(b);
    expect(same).toBe(false);
  });

  it("covers every source character exactly once", () => {
    const questions = buildListeningQuestions(ITEMS, 99);
    const chars = questions.map((q) => q.char).sort();
    const source = ITEMS.map((i) => i.char).sort();
    expect(chars).toEqual(source);
  });
});

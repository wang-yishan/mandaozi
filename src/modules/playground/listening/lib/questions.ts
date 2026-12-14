import type { HanziVocabItem } from "../../shared/types";

export type ListeningQuestion = {
  char: string;
  meaningKey: string;
  options: string[];
  answerIndex: number;
};

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = result[i];
    result[i] = result[j] as T;
    result[j] = temp as T;
  }
  return result;
}

function pickDistractors(
  correct: string,
  pool: readonly string[],
  rng: () => number,
  count: number,
): string[] {
  const candidates = pool.filter((char) => char !== correct);
  return shuffle(candidates, rng).slice(0, count);
}

export function buildListeningQuestions(
  items: readonly HanziVocabItem[],
  seed = 1,
): ListeningQuestion[] {
  const pool = items.map((item) => item.char);
  const rng = createRng(seed);
  const ordered = shuffle(items, rng);

  return ordered.map((item) => {
    const distractors = pickDistractors(item.char, pool, rng, 3);
    const options = shuffle([item.char, ...distractors], rng);
    return {
      char: item.char,
      meaningKey: item.meaningKey,
      options,
      answerIndex: options.indexOf(item.char),
    };
  });
}

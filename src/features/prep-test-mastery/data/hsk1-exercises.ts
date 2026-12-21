import { HSK1_REQUIRED_WORDS, type Hsk1Word } from "./hsk1-required-words";

export const HSK1_EXERCISE_BATCH_SIZE = 50;

export type Hsk1ListeningQuestion = {
  id: string;
  wordId: string;
  hanzi: string;
  pinyin: string;
  correctMeaningId: string;
  correctMeaningEn: string;
  options: Array<{
    hanzi: string;
    meaningId: string;
    meaningEn: string;
  }>;
};

export type Hsk1ReadingQuestion = {
  id: string;
  wordId: string;
  /** Text shown as the main prompt/stimulus */
  prompt: string;
  /** Secondary context (pinyin) */
  promptPinyin: string;
  kind: "word-meaning" | "word-match";
  /** Correct option value */
  correctAnswer: string;
  options: Array<{ value: string; label: string }>;
  /** For review */
  answerLabel: string;
};

function shuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

function pickDistractors(correct: Hsk1Word, pool: Hsk1Word[], count: number, seed: number): Hsk1Word[] {
  const others = pool.filter((w) => w.id !== correct.id);
  return shuffle(others, seed).slice(0, count);
}

export function getHsk1BatchCount(batchSize = HSK1_EXERCISE_BATCH_SIZE): number {
  return Math.max(1, Math.ceil(HSK1_REQUIRED_WORDS.length / batchSize));
}

export function getHsk1BatchWords(batchIndex = 0, batchSize = HSK1_EXERCISE_BATCH_SIZE): Hsk1Word[] {
  const start = batchIndex * batchSize;
  return HSK1_REQUIRED_WORDS.slice(start, start + batchSize);
}

export function buildListeningQuestions(
  seed = 1,
  batchIndex = 0,
  batchSize = HSK1_EXERCISE_BATCH_SIZE,
): Hsk1ListeningQuestion[] {
  const batch = getHsk1BatchWords(batchIndex, batchSize);
  const ordered = shuffle(batch, seed + batchIndex * 101);
  return ordered.map((word, i) => {
    const distractors = pickDistractors(word, HSK1_REQUIRED_WORDS, 3, seed + batchIndex * 101 + i * 7 + 3);
    const options = shuffle(
      [word, ...distractors].map((w) => ({
        hanzi: w.hanzi,
        meaningId: w.idMeaning,
        meaningEn: w.en,
      })),
      seed + batchIndex * 101 + i * 13 + 5,
    );
    return {
      id: `listen-${word.id}-${seed}`,
      wordId: word.id,
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      correctMeaningId: word.idMeaning,
      correctMeaningEn: word.en,
      options,
    };
  });
}

export function buildReadingQuestions(
  seed = 1,
  locale: "id" | "en" = "id",
  batchIndex = 0,
  batchSize = HSK1_EXERCISE_BATCH_SIZE,
): Hsk1ReadingQuestion[] {
  const batch = getHsk1BatchWords(batchIndex, batchSize);
  const ordered = shuffle(batch, seed + batchIndex * 131);
  return ordered.map((word, i) => {
    const distractors = pickDistractors(word, HSK1_REQUIRED_WORDS, 3, seed + batchIndex * 131 + i * 11 + 2);
    const meaning = locale === "en" ? word.en : word.idMeaning;
    const useWordMeaning = i % 2 === 0;

    if (useWordMeaning) {
      const options = shuffle(
        [word, ...distractors].map((w) => ({
          value: w.id,
          label: locale === "en" ? w.en : w.idMeaning,
        })),
        seed + batchIndex * 131 + i * 17 + 1,
      );
      return {
        id: `read-${word.id}-${seed}`,
        wordId: word.id,
        prompt: word.hanzi,
        promptPinyin: word.pinyin,
        kind: "word-meaning" as const,
        correctAnswer: word.id,
        options,
        answerLabel: meaning,
      };
    }

    const options = shuffle(
      [word, ...distractors].map((w) => ({
        value: w.id,
        label: `${w.hanzi} (${w.pinyin})`,
      })),
      seed + batchIndex * 131 + i * 19 + 4,
    );
    return {
      id: `read-${word.id}-${seed}`,
      wordId: word.id,
      prompt: meaning,
      promptPinyin: "",
      kind: "word-match" as const,
      correctAnswer: word.id,
      options,
      answerLabel: `${word.hanzi} (${word.pinyin})`,
    };
  });
}

export function buildAllListeningQuestions(seed = 1): Hsk1ListeningQuestion[] {
  const total = getHsk1BatchCount();
  return Array.from({ length: total }, (_, i) => buildListeningQuestions(seed, i)).flat();
}

export function buildAllReadingQuestions(seed = 1, locale: "id" | "en" = "id"): Hsk1ReadingQuestion[] {
  const total = getHsk1BatchCount();
  return Array.from({ length: total }, (_, i) => buildReadingQuestions(seed, locale, i)).flat();
}

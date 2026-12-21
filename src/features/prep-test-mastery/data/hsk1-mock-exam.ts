import { HSK1_REQUIRED_WORDS, type Hsk1Word } from "./hsk1-required-words";

export type ExamSection = "listening" | "reading" | "writing";

export type Hsk1ExamQuestion = {
  id: string;
  section: ExamSection;
  prompt: string;
  promptSecondary?: string;
  /** For listening questions, the text to speak. */
  speakText?: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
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
  return shuffle(pool.filter((w) => w.id !== correct.id), seed).slice(0, count);
}

export const HSK1_EXAM_DURATION_SECONDS = 15 * 60; // 15 minutes
export const HSK1_EXAM_QUESTIONS_PER_SECTION = 10;

/**
 * Build a deterministic HSK 1 mock exam sampled from the full 300-word list.
 * 30 questions: 10 listening + 10 reading + 10 writing (all multiple choice).
 * Pass a different seed to reshuffle/re-sample.
 */
export function buildHsk1MockExam(
  seed = 1,
  locale: "id" | "en" = "id",
): Hsk1ExamQuestion[] {
  const pool = shuffle([...HSK1_REQUIRED_WORDS], seed);
  const t = (id: string, en: string) => (locale === "en" ? en : id);
  const meaning = (w: Hsk1Word) => (locale === "en" ? w.en : w.idMeaning);

  const take = (offset: number, n: number) => pool.slice(offset, offset + n);

  const listening = take(0, HSK1_EXAM_QUESTIONS_PER_SECTION).map((word, i) => {
    const distractors = pickDistractors(word, HSK1_REQUIRED_WORDS, 3, seed + i * 3 + 10);
    const options = shuffle(
      [word, ...distractors].map((w) => ({
        id: w.id,
        label: locale === "en" ? `${w.en} (${w.idMeaning})` : `${w.idMeaning} (${w.en})`,
      })),
      seed + i * 5 + 20,
    );
    return {
      id: `exam-l-${word.id}-${seed}`,
      section: "listening" as const,
      prompt: t(
        "Dengarkan audio, lalu pilih arti yang tepat.",
        "Listen to the audio, then choose the correct meaning.",
      ),
      promptSecondary: word.pinyin,
      speakText: word.hanzi,
      options,
      correctOptionId: word.id,
    };
  });

  const reading = take(10, HSK1_EXAM_QUESTIONS_PER_SECTION).map((word, i) => {
    const distractors = pickDistractors(word, HSK1_REQUIRED_WORDS, 3, seed + i * 7 + 40);
    const options = shuffle(
      [word, ...distractors].map((w) => ({
        id: w.id,
        label: meaning(w),
      })),
      seed + i * 9 + 50,
    );
    return {
      id: `exam-r-${word.id}-${seed}`,
      section: "reading" as const,
      prompt: word.hanzi,
      promptSecondary: t(
        `Pinyin: ${word.pinyin} — Pilih arti yang tepat.`,
        `Pinyin: ${word.pinyin} — Choose the correct meaning.`,
      ),
      options,
      correctOptionId: word.id,
    };
  });

  const writing = take(20, HSK1_EXAM_QUESTIONS_PER_SECTION).map((word, i) => {
    const distractors = pickDistractors(word, HSK1_REQUIRED_WORDS, 3, seed + i * 11 + 70);
    const options = shuffle(
      [word, ...distractors].map((w) => ({
        id: w.id,
        label: w.hanzi,
      })),
      seed + i * 13 + 80,
    );
    return {
      id: `exam-w-${word.id}-${seed}`,
      section: "writing" as const,
      prompt: t(
        `Pilih hanzi yang tepat untuk: "${word.idMeaning}"`,
        `Choose the correct hanzi for: "${word.en}"`,
      ),
      promptSecondary: `${word.pinyin} · ${locale === "en" ? word.idMeaning : word.en}`,
      options,
      correctOptionId: word.id,
    };
  });

  return [...listening, ...reading, ...writing];
}

import { HSK1_REQUIRED_WORDS, type Hsk1Word } from "./hsk1-required-words";

export type { Hsk1Word } from "./hsk1-required-words";
export { HSK1_REQUIRED_WORDS, HSK1_WORD_COUNT, getHsk1WordByHanzi } from "./hsk1-required-words";

/** Compatibility shape used by existing drill components. */
export type Hsk1VocabEntry = {
  hanzi: string;
  pinyin: string;
  en: string;
  id: string; // Indonesian meaning
  hsk: "HSK1";
  ex: string;
  exId: string;
};

export const HSK1_VOCAB: Hsk1VocabEntry[] = HSK1_REQUIRED_WORDS.map((w) => ({
  hanzi: w.hanzi,
  pinyin: w.pinyin,
  en: w.en,
  id: w.idMeaning,
  hsk: "HSK1",
  ex: w.ex ?? `${w.hanzi}`,
  exId: w.exId ?? w.idMeaning,
}));

export type Hsk1Character = {
  char: string;
  pinyin: string;
  meaningEn: string;
  meaningId: string;
  sourceWord: string;
  sourcePinyin: string;
};

/**
 * Single-character practice pool derived from the full HSK 1 (300 words) list.
 * Multi-character words are split so HanziWriter can practice one character at a time.
 */
export const HSK1_CHARACTERS: Hsk1Character[] = HSK1_REQUIRED_WORDS.flatMap((word) => {
  const chars = Array.from(word.hanzi);
  const pinyinParts = word.pinyin.split(/\s+/);
  if (chars.length === 1) {
    return [
      {
        char: chars[0]!,
        pinyin: word.pinyin,
        meaningEn: word.en,
        meaningId: word.idMeaning,
        sourceWord: word.hanzi,
        sourcePinyin: word.pinyin,
      },
    ];
  }
  return chars.map((char, i) => ({
    char,
    pinyin: pinyinParts[i] ?? word.pinyin,
    meaningEn: word.en,
    meaningId: word.idMeaning,
    sourceWord: word.hanzi,
    sourcePinyin: word.pinyin,
  }));
});

export function getHsk1ByHanzi(hanzi: string): Hsk1VocabEntry | undefined {
  return HSK1_VOCAB.find((w) => w.hanzi === hanzi);
}

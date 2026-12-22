import { HSK1_REQUIRED_WORDS } from "./hsk1-required-words";

export type { Hsk1Word } from "./hsk1-required-words";
export {
  getHsk1WordByHanzi,
  HSK1_REQUIRED_WORDS,
  HSK1_WORD_COUNT,
} from "./hsk1-required-words";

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
export const HSK1_CHARACTERS: Hsk1Character[] = HSK1_REQUIRED_WORDS.flatMap(
  (word) => {
    const chars = Array.from(word.hanzi);
    const pinyinParts = word.pinyin.split(/\s+/);
    if (chars.length === 1) {
      const char = chars[0] ?? word.hanzi;
      return [
        {
          char,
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
  },
);

export type Hsk1UniqueCharacter = {
  char: string;
  pinyin: string;
  meaningEn: string;
  meaningId: string;
};

/**
 * Unique single-character list for writing practice.
 * Prefers a standalone single-char word entry when available so the
 * pinyin/meaning reflects the character itself (not a parent word).
 */
export const HSK1_UNIQUE_CHARACTERS: Hsk1UniqueCharacter[] = (() => {
  const byChar = new Map<string, Hsk1Character>();
  for (const entry of HSK1_CHARACTERS) {
    const existing = byChar.get(entry.char);
    if (!existing) {
      byChar.set(entry.char, entry);
      continue;
    }
    // Prefer a standalone single-char word entry.
    if (existing.sourceWord.length !== 1 && entry.sourceWord.length === 1) {
      byChar.set(entry.char, entry);
    }
  }
  return Array.from(byChar.values()).map((entry) => ({
    char: entry.char,
    pinyin: entry.pinyin,
    meaningEn: entry.meaningEn,
    meaningId: entry.meaningId,
  }));
})();

export function getHsk1ByHanzi(hanzi: string): Hsk1VocabEntry | undefined {
  return HSK1_VOCAB.find((w) => w.hanzi === hanzi);
}

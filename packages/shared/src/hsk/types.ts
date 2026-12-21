/**
 * Shared, platform-independent HSK data contracts.
 *
 * These types mirror the JSON files under public/data/hsk/ and are safe to use
 * in web, server-side scripts, and future React Native clients.
 */

/** One entry in public/data/hsk/index.json (lightweight routing index). */
export type HskIndexEntry = {
  /** HSK level (1-9). A number for the primary/first-appearance level. */
  l: number;
  /** Tone-less, lowercased, space-less pinyin used for fast lookup (e.g. "xuexi"). */
  p: string;
};

/** Full index.json shape: hanzi (or variant key) -> routing entry. */
export type HskIndexFile = Record<string, HskIndexEntry>;

/** A word entry from public/data/hsk/words/{level}.json. */
export type HskWordEntry = {
  id: string;
  /** Sequence number within the level (1-based). */
  seq: number;
  /** Simplified hanzi (may contain variant markers like "|" in source keys). */
  hanzi: string;
  traditional: string;
  /** Toned pinyin as displayed (e.g. "xuéxí"). */
  pinyin: string;
  /** English meaning (may be empty when unavailable). */
  en: string;
  /** Part-of-speech code(s) from source (e.g. "V", "N/V"). */
  pos: string;
  /** HSK 3.0 level (1-9). */
  level: number;
  /** Present for the official 7-9 band entries that were split across files 7/8/9. */
  band?: "7-9";
};

/** A character entry from public/data/hsk/chars/{level}.json. */
export type HskCharEntry = {
  id: string;
  /** Sequence number within the level (1-based). */
  seq: number;
  hanzi: string;
  traditional: string;
  /** HSK 3.0 level (1-9). */
  level: number;
  /** Present for the official 7-9 band entries that were split across files 7/8/9. */
  band?: "7-9";
  /** Tone-less pinyin when known (best-effort; may be absent for some char-only entries). */
  pinyin?: string;
  writingLevel: number | null;
  freq: number | null;
  /** Space-separated example words from the character source. */
  examples: string;
};

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type HskEntryKind = "words" | "chars";

/** Minimal routing info returned by O(1) index lookups. */
export type HskRoute = {
  hanzi: string;
  level: number;
  pinyin: string;
};

/**
 * Inverted meaning index: normalized token -> list of hanzi keys.
 * Generated as public/data/hsk/meanings.json for O(1) meaning lookup.
 */
export type HskMeaningIndexFile = Record<string, string[]>;


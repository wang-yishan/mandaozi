/**
 * Platform-independent CC-CEDICT data contracts.
 *
 * Source format (cedict_ts.u8):
 *   Traditional Simplified [pin1 yin1] /gloss 1/gloss 2/
 * Pinyin keeps tone numbers as provided by CC-CEDICT.
 */

export type CedictEntry = {
  /** Deterministic id: `${traditional}|${simplified}|${pinyin}` (+ `#n` for rare duplicates). */
  id: string;
  simplified: string;
  traditional: string;
  /** Tone-number pinyin as in CC-CEDICT, e.g. "ni3 hao3". */
  pinyin: string;
  /** English meaning/glosses as in CC-CEDICT, e.g. "hello; hi". */
  meaningEn: string;
};

/** A compact entry stored in chunked JSON artifacts. */
export type CedictCompactEntry = {
  /** id */
  id: string;
  /** simplified */
  s: string;
  /** traditional */
  t: string;
  /** pinyin (tone numbers, source form) e.g. "ni3 hao3" */
  p: string;
  /** pinyin (tone marks, display-ready) e.g. "nǐ hǎo" */
  pm: string;
  /** meaning (English, from CC-CEDICT) */
  m: string;
  /** meaning (Indonesian, from CC-CIDICT; empty string when no match) */
  mi: string;
  /** normalized pinyin for search: lowercased, tone marks/numbers removed, no spaces */
  pn: string;
};

export type CedictManifest = {
  source: "CC-CEDICT";
  sourceUrl: string;
  indonesianSource?: string;
  indonesianSourceUrl?: string;
  license: "CC-BY-SA-4.0";
  licenseUrl: string;
  attribution: string;
  release: string;
  indonesianRelease?: string;
  entryCount: number;
  translatedCount?: number;
  chunkSize: number;
  chunkCount: number;
  generatedAt: string;
  files: {
    index: string;
    chunksDir: string;
  };
};

/** index.json: hanzi -> array of [chunkIndex, positionInChunk] */
export type CedictIndexFile = Record<string, Array<[number, number]>>;

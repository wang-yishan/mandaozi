/**
 * Pure pinyin (tone-marked) -> Zhuyin (Bopomofo) conversion.
 *
 * Data source of truth lives in ./data/* (static code DB).
 * No dependency on cnchar, React, Next, or DOM. Safe for web and future mobile.
 */

import { BOPOMOFO_SYLLABLES } from "./data/bopomofo-syllables";
import {
  TONE_MARK_TO_BASE,
  ZHUYIN_TONE_MARK,
  type ZhuyinTone,
} from "./data/zhuyin-tones";

function normalizeBase(input: string): string {
  return input
    .toLowerCase()
    .replace(/v/g, "ü")
    .replace(/u:/g, "ü")
    .trim();
}

function stripTone(pinyin: string): { base: string; tone: ZhuyinTone } {
  let tone: ZhuyinTone = 0;
  let base = "";

  for (const ch of normalizeBase(pinyin)) {
    const marked =
      TONE_MARK_TO_BASE[ch as keyof typeof TONE_MARK_TO_BASE];

    if (marked) {
      base += marked.base;
      tone = marked.tone;
      continue;
    }

    // numbered tone support (e.g. ni3 / ma5)
    if (ch >= "1" && ch <= "5") {
      const n = Number(ch);
      tone = n === 5 ? 0 : (n as 1 | 2 | 3 | 4);
      continue;
    }

    base += ch;
  }

  // Common alternate spellings
  if (base === "lue" || base === "lve") base = "lüe";
  if (base === "nue" || base === "nve") base = "nüe";

  return { base, tone };
}

/**
 * Convert a single pinyin syllable (tone mark or tone number) to Zhuyin.
 * Returns empty string for empty/unknown input.
 */
export function toZhuyin(pinyin: string): string {
  const raw = pinyin?.trim();
  if (!raw) return "";

  // Preserve punctuation/whitespace-only as-is.
  if (!/[a-zA-ZüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜv:]/.test(raw)) return raw;

  const { base, tone } = stripTone(raw);
  if (!base) return "";

  // lookup from static syllable DB
  let zhuyin = BOPOMOFO_SYLLABLES[base];

  // try without leading apostrophe (safety for split syllables)
  if (!zhuyin && base.startsWith("'")) {
    zhuyin = BOPOMOFO_SYLLABLES[base.slice(1)];
  }

  if (!zhuyin) {
    // rare ê form fallback
    if (raw.includes("ê")) {
      zhuyin = BOPOMOFO_SYLLABLES["ê"];
    }
  }

  if (!zhuyin) return "";

  const mark = ZHUYIN_TONE_MARK[tone];
  if (tone === 0) {
    // neutral tone mark precedes the syllable in Zhuyin
    return `${mark}${zhuyin}`;
  }
  return `${zhuyin}${mark}`;
}

/** Convert a list of pinyin syllables to Zhuyin syllables (index-aligned). */
export function toZhuyinList(pinyin: readonly string[]): string[] {
  return pinyin.map((item) => toZhuyin(item));
}

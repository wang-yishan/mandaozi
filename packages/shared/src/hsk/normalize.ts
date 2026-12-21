/**
 * Pure normalization utilities for HSK lookups.
 * No DOM, no fetch, no React — safe for web, server scripts, and React Native.
 */

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const WHITESPACE = /\s+/g;

/**
 * Normalize pinyin for lookup/indexing:
 * - NFD decompose then strip tone marks
 * - lowercase
 * - ü / Ü -> v (common ASCII fallback)
 * - remove spaces and middle dots
 *
 * Examples: "xué xí" -> "xuexi", "nǚ" -> "nv", "lǜ" -> "lv"
 */
export function normalizePinyin(input: string): string {
  return input
    .normalize("NFD")
    .replace(/u\u0308/gi, "v") // ü decomposed (u + diaeresis) -> v before stripping other marks
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replace(/ü/g, "v")
    .replace(/u:/g, "v")
    .replace(/·/g, "")
    .replace(WHITESPACE, "")
    .trim();
}

/**
 * Expand a hanzi key into lookup aliases.
 *
 * Handles source forms found in HSK 3.0 data:
 * - "爸爸|爸"        -> ["爸爸|爸", "爸爸", "爸"]
 * - "第（第二）"     -> ["第（第二）", "第"]
 * - "有（一）点儿"   -> ["有（一）点儿", "有点儿"]  (example inside)
 * - plain "学习"     -> ["学习"]
 *
 * The returned list always includes the original key first.
 */
export function expandHanziAliases(hanzi: string): string[] {
  const out: string[] = [];
  const push = (v: string) => {
    const s = v.trim();
    if (s && !out.includes(s)) out.push(s);
  };

  push(hanzi);

  // Variant split: "爸爸|爸"
  if (hanzi.includes("|")) {
    for (const part of hanzi.split("|")) push(part);
  }

  // Parenthesized example: "第（第二）" / "们（朋友们）"
  const withoutExample = hanzi
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*\)/g, "")
    .trim();
  if (withoutExample && withoutExample !== hanzi) {
    push(withoutExample);
    // The stripped form may itself contain variants.
    if (withoutExample.includes("|")) {
      for (const part of withoutExample.split("|")) push(part);
    }
  }

  return out;
}

/**
 * Tokenize an English meaning string into normalized lookup tokens.
 * "to love; to be fond of; to like" -> ["to love", "to be fond of", "to like", ...]
 * Also emits single words for broader matching.
 */
export function tokenizeMeaning(meaning: string): string[] {
  const tokens = new Set<string>();
  const raw = meaning.toLowerCase().trim();
  if (!raw) return [];

  // Phrase-level tokens split by common separators.
  for (const part of raw.split(/[;,/()]+/)) {
    const phrase = part.trim().replace(/\s+/g, " ");
    if (phrase.length >= 2) tokens.add(phrase);
  }

  // Word-level tokens for single-word lookups (skip very short/common stop words).
  const stop = new Set(["to", "be", "a", "an", "the", "of", "in", "on", "at", "for", "or", "and", "sb", "sth"]);
  for (const word of raw.split(/[^a-z0-9'-]+/)) {
    if (word.length >= 2 && !stop.has(word)) tokens.add(word);
  }

  return [...tokens];
}

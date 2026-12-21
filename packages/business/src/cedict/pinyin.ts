const TONE_MARKS: Record<string, readonly string[]> = {
  a: ["a", "ā", "á", "ǎ", "à", "a"],
  e: ["e", "ē", "é", "ě", "è", "e"],
  i: ["i", "ī", "í", "ǐ", "ì", "i"],
  o: ["o", "ō", "ó", "ǒ", "ò", "o"],
  u: ["u", "ū", "ú", "ǔ", "ù", "u"],
  ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ", "ü"],
  m: ["m", "m̄", "ḿ", "m̌", "m̀", "m"],
  n: ["n", "n̄", "ń", "ň", "ǹ", "n"],
};

const VOWELS = new Set(["a", "e", "i", "o", "u", "ü"]);

function isToneDigit(ch: string): boolean {
  return ch >= "1" && ch <= "5";
}

function lower(ch: string): string {
  return ch.toLowerCase();
}

function applyCase(original: string, replacement: string): string {
  return original === original.toUpperCase() && original !== original.toLowerCase()
    ? replacement.toUpperCase()
    : replacement;
}

function findToneMarkIndex(chars: string[]): number {
  const lowered = chars.map((c) => lower(c));

  // Rule 1: a and e always take the mark.
  for (let i = 0; i < lowered.length; i++) {
    if (lowered[i] === "a" || lowered[i] === "e") return i;
  }

  // Rule 2: in "ou", o takes the mark.
  for (let i = 0; i < lowered.length - 1; i++) {
    if (lowered[i] === "o" && lowered[i + 1] === "u") return i;
  }

  // Rule 3: otherwise the last vowel takes the mark.
  for (let i = lowered.length - 1; i >= 0; i--) {
    if (VOWELS.has(lowered[i])) return i;
  }

  // Fallback for syllabic nasals: m, n, ng, hm, hng.
  for (let i = lowered.length - 1; i >= 0; i--) {
    if (lowered[i] === "n" || lowered[i] === "m") return i;
  }

  return -1;
}

/**
 * Convert one numbered-pinyin syllable to tone-marked pinyin.
 * Examples: "ni3" -> "nǐ", "Zhong1" -> "Zhōng", "lu:4" -> "lǜ", "r5" -> "r", "m2" -> "ḿ"
 */
export function numberedSyllableToToneMarked(syllable: string): string {
  if (!syllable) return syllable;

  // Extract tone number (1-5) if present.
  let tone = 5;
  let core = "";
  for (let i = 0; i < syllable.length; i++) {
    const ch = syllable[i];
    if (isToneDigit(ch)) {
      tone = Number(ch);
      continue;
    }
    core += ch;
  }

  // Normalize u: / v -> ü (preserve case).
  const normalized: string[] = [];
  for (let i = 0; i < core.length; i++) {
    const ch = core[i];
    const next = core[i + 1];
    if (lower(ch) === "u" && next === ":") {
      normalized.push(ch === "U" ? "Ü" : "ü");
      i++;
      continue;
    }
    if (lower(ch) === "v") {
      normalized.push(ch === "V" ? "Ü" : "ü");
      continue;
    }
    normalized.push(ch);
  }

  if (tone < 1 || tone > 5 || tone === 5) {
    return normalized.join("");
  }

  const markIndex = findToneMarkIndex(normalized);
  if (markIndex === -1) return normalized.join("");

  const original = normalized[markIndex];
  const base = lower(original);
  const marks = TONE_MARKS[base];
  if (!marks) return normalized.join("");

  normalized[markIndex] = applyCase(original, marks[tone]);
  return normalized.join("");
}

/**
 * Convert a numbered-pinyin string (space-separated syllables) to tone-marked pinyin.
 * Keeps non-pinyin tokens as-is.
 * Examples:
 *  - "ni3 hao3" -> "nǐ hǎo"
 *  - "Zhong1 guo2" -> "Zhōng guó"
 *  - "lu:4" -> "lǜ"
 *  - "A1 la1 bo2 yu3" -> "Ā lā bó yǔ"
 */
export function numberedPinyinToToneMarked(pinyin: string): string {
  if (!pinyin) return pinyin;
  return pinyin
    .split(/(\s+)/)
    .map((part) => {
      if (!part || /^\s+$/.test(part)) return part;
      if (!/[A-Za-züÜvV:]/.test(part)) return part;
      return numberedSyllableToToneMarked(part);
    })
    .join("");
}

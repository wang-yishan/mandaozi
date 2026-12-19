/**
 * Returns 1-4 for toned syllables, or 5 for neutral/no-tone.
 * Dictionary UI uses 5 as "neutral" bucket.
 */
export function toneNumberFromPinyin(pinyin: string): number {
  const map: Record<string, number> = {
    ā: 1,
    á: 2,
    ǎ: 3,
    à: 4,
    ē: 1,
    é: 2,
    ě: 3,
    è: 4,
    ī: 1,
    í: 2,
    ǐ: 3,
    ì: 4,
    ō: 1,
    ó: 2,
    ǒ: 3,
    ò: 4,
    ū: 1,
    ú: 2,
    ǔ: 3,
    ù: 4,
    ǖ: 1,
    ǘ: 2,
    ǚ: 3,
    ǜ: 4,
  };

  for (const ch of pinyin.normalize("NFD")) {
    const tone = map[ch];
    if (tone) return tone;
  }
  for (const ch of pinyin) {
    const tone = map[ch];
    if (tone) return tone;
  }
  return 5;
}

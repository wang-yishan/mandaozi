/**
 * Aligns raw pinyin tokens to the characters of a text, one-to-one.
 *
 * - Pinyin tokens are lowercased for consistency with {@link HanziInfo.pinyin}.
 * - Punctuation/whitespace (or any token that is not a Latin pinyin syllable)
 *   yields an empty string so the UI can skip rendering ruby for it.
 * - When lengths mismatch, the result is still sized to the input characters.
 */
export function alignPinyinToChars(
  text: string,
  rawPinyin: string[],
): string[] {
  const chars = Array.from(text);

  return chars.map((char, index) => {
    const raw = rawPinyin[index];
    if (typeof raw !== "string" || raw.length === 0) return "";
    if (isPunctuationOrSpace(char)) return "";

    // cnchar may return the punctuation/symbol itself for non-Hanzi chars.
    if (!/[A-Za-zĀ-ǜ]/.test(raw)) return "";

    return raw.toLowerCase();
  });
}

function isPunctuationOrSpace(char: string): boolean {
  return /\s/.test(char) || /\p{P}/u.test(char) || /\p{S}/u.test(char);
}

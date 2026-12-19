/**
 * Character-level reading annotation model.
 *
 * Pure domain type/helpers (no React/DOM/Next). Reusable by web and future mobile.
 */

export interface CharacterAnnotation {
  hanzi: string;
  zhuyin: string;
  pinyin: string;
}

export interface AnnotatedText {
  text: string;
  characters: CharacterAnnotation[];
}

/**
 * Build per-character annotations aligned by character index.
 * Missing pinyin/zhuyin entries fall back to empty strings.
 */
export function buildCharacterAnnotations(
  text: string,
  pinyin: readonly string[] = [],
  zhuyin: readonly string[] = [],
): CharacterAnnotation[] {
  return Array.from(text).map((hanzi, index) => ({
    hanzi,
    pinyin: pinyin[index] ?? "",
    zhuyin: zhuyin[index] ?? "",
  }));
}

export function annotateText(
  text: string,
  pinyin: readonly string[] = [],
  zhuyin: readonly string[] = [],
): AnnotatedText {
  return {
    text,
    characters: buildCharacterAnnotations(text, pinyin, zhuyin),
  };
}

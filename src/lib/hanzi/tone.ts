export type PinyinTone = 1 | 2 | 3 | 4 | 0;

/**
 * Extract tone number from pinyin containing tone marks (e.g. "nǐ" -> 3, "hǎo" -> 3).
 * Returns 0 for neutral/untouched pinyin with no tone mark.
 */
export function getPinyinTone(pinyin: string): PinyinTone {
  if (!pinyin) return 0;

  for (const ch of pinyin) {
    switch (ch) {
      // first tone: ā ē ī ō ū ǖ
      case "ā":
      case "ē":
      case "ī":
      case "ō":
      case "ū":
      case "ǖ":
        return 1;
      // second tone: á é í ó ú ǘ
      case "á":
      case "é":
      case "í":
      case "ó":
      case "ú":
      case "ǘ":
        return 2;
      // third tone: ǎ ě ǐ ǒ ǔ ǚ
      case "ǎ":
      case "ě":
      case "ǐ":
      case "ǒ":
      case "ǔ":
      case "ǚ":
        return 3;
      // fourth tone: à è ì ò ù ǜ
      case "à":
      case "è":
      case "ì":
      case "ò":
      case "ù":
      case "ǜ":
        return 4;
      default:
        break;
    }
  }

  return 0;
}

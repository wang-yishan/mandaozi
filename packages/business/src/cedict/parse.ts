import type { CedictEntry } from "../../../shared/src/cedict/types";

const LINE_RE = /^(\S+)\s+(\S+)\s+\[([^\]]*)\]\s+\/(.+)\/\s*$/;
const TONE_NUMBER_RE = /\d/g;
const NON_LETTER_RE = /[^a-z:]+/g;
const WHITESPACE_RE = /\s+/g;

export type ParseCedictOptions = {
  /**
   * When true, throw on malformed non-comment lines.
   * When false (default), skip malformed lines and report them via onError.
   */
  strict?: boolean;
  onError?: (line: string, lineNumber: number) => void;
};

export function isCedictCommentOrEmpty(line: string): boolean {
  const trimmed = line.trim();
  return trimmed === "" || trimmed.startsWith("#");
}

/**
 * Parse one CC-CEDICT line.
 * Returns null for comments/empty lines.
 * Throws (or reports) for malformed content lines.
 */
export function parseCedictLine(
  line: string,
  lineNumber = 0,
  options: ParseCedictOptions = {},
): CedictEntry | null {
  if (isCedictCommentOrEmpty(line)) return null;

  const match = line.match(LINE_RE);
  if (!match) {
    if (options.strict) {
      throw new Error(`Invalid CC-CEDICT line ${lineNumber}: ${line.slice(0, 120)}`);
    }
    options.onError?.(line, lineNumber);
    return null;
  }

  const [, traditional, simplified, pinyin, rawMeaning] = match;
  return {
    id: makeCedictId(traditional, simplified, pinyin),
    traditional,
    simplified,
    pinyin,
    meaningEn: rawMeaning.replaceAll("/", "; "),
  };
}

/**
 * Parse CC-CEDICT text content. Skips comments/empty lines.
 * Duplicate ids (same trad|simp|pinyin) get a deterministic `#n` suffix.
 */
export function parseCedictText(
  text: string,
  options: ParseCedictOptions = {},
): CedictEntry[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const entries: CedictEntry[] = [];
  const seen = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const entry = parseCedictLine(lines[i], i + 1, options);
    if (!entry) continue;

    const count = (seen.get(entry.id) ?? 0) + 1;
    seen.set(entry.id, count);
    if (count > 1) {
      entries.push({ ...entry, id: `${entry.id}#${count}` });
    } else {
      entries.push(entry);
    }
  }

  return entries;
}

export function makeCedictId(
  traditional: string,
  simplified: string,
  pinyin: string,
): string {
  return `${traditional}|${simplified}|${pinyin}`;
}

/**
 * Normalize pinyin for lookup/search indexing.
 * - lowercase
 * - removes tone numbers
 * - removes spaces and punctuation (keeps letters and ':' for u: cases)
 * Example: "ni3 hao3" -> "nihao", "lu:4" -> "lu:"
 */
export function normalizeCedictPinyin(pinyin: string): string {
  return pinyin
    .toLowerCase()
    .replace(WHITESPACE_RE, "")
    .replace(TONE_NUMBER_RE, "")
    .replace(NON_LETTER_RE, "");
}

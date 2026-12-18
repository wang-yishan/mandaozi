import { alignPinyinToChars } from "../../hanzi/pinyin";
import type { PinyinSpellPort } from "../shared/ports";
import type { SongData, SongLine, SongTranslationMap } from "./schema";

export type ParsedLyricPair = { pinyin: string; hanzi: string };

const REFF_MARKER = /^\s*-*\s*re+\s*f+\s*-*\s*$/i;

export function isSkippableLyricLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (REFF_MARKER.test(trimmed)) return true;
  if (/^-{3,}$/.test(trimmed)) return true;
  if (/^repeat\b/i.test(trimmed)) return true;
  if (/^\(.*\)$/.test(trimmed)) return true;
  return false;
}

function isHanziLine(line: string): boolean {
  return /\p{Script=Han}/u.test(line);
}

function isPinyinLine(line: string): boolean {
  if (/\p{Script=Han}/u.test(line)) return false;
  return /[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(line);
}

export function parseRawLyrics(raw: string): ParsedLyricPair[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const pairs: ParsedLyricPair[] = [];
  let pendingPinyin: string | null = null;

  for (const line of lines) {
    const trimmed = line.trimEnd();
    if (isSkippableLyricLine(trimmed)) {
      if (trimmed.trim() && !/^\s*$/.test(trimmed)) {
        pendingPinyin = null;
      }
      continue;
    }
    if (isPinyinLine(trimmed)) {
      pendingPinyin = trimmed.trim();
      continue;
    }
    if (isHanziLine(trimmed)) {
      pairs.push({ pinyin: pendingPinyin ?? "", hanzi: trimmed.trim() });
      pendingPinyin = null;
    }
  }
  return pairs;
}

export function dedupeLyricPairs(
  pairs: readonly ParsedLyricPair[],
): ParsedLyricPair[] {
  const seen = new Set<string>();
  const out: ParsedLyricPair[] = [];
  for (const pair of pairs) {
    if (seen.has(pair.hanzi)) continue;
    seen.add(pair.hanzi);
    out.push(pair);
  }
  return out;
}

function padId(n: number): string {
  return String(n).padStart(2, "0");
}

export async function buildSongData(opts: {
  raw: string;
  translations: SongTranslationMap;
  id: string;
  title: { id: string; en: string };
  artist: string;
  spellPort: PinyinSpellPort;
}): Promise<{ song: SongData; pairs: ParsedLyricPair[] }> {
  const pairs = dedupeLyricPairs(parseRawLyrics(opts.raw));
  const lines: SongLine[] = [];

  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i];
    if (!pair) continue;
    const meaning = opts.translations[pair.hanzi];
    if (!meaning) {
      throw new Error(`Missing translation for hanzi line: ${pair.hanzi}`);
    }
    const rawPinyin = await opts.spellPort.spell(pair.hanzi);
    const pinyin = alignPinyinToChars(pair.hanzi, rawPinyin).map(
      (reading, i) => {
        const ch = Array.from(pair.hanzi)[i] ?? "";
        return /\p{Script=Han}/u.test(ch) ? reading : "";
      },
    );
    lines.push({
      id: `${opts.id}-${padId(i + 1)}`,
      hanzi: pair.hanzi,
      pinyin,
      meaning,
    });
  }

  return {
    pairs,
    song: {
      id: opts.id,
      title: opts.title,
      artist: opts.artist,
      lines,
    },
  };
}

export function buildCleanLyricText(
  song: Pick<SongData, "title" | "artist">,
  pairs: readonly ParsedLyricPair[],
): string {
  const out: string[] = [];
  out.push(`${song.title.id} (${song.title.en})`);
  out.push(song.artist);
  out.push("");
  for (const pair of pairs) {
    if (pair.pinyin) out.push(pair.pinyin);
    out.push(pair.hanzi);
    out.push("");
  }
  return `${out.join("\n").trimEnd()}\n`;
}

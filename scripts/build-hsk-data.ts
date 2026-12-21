/**
 * Deterministic generator for public/data/hsk/*.
 *
 * Sources (downloaded into inkubasi/):
 * - ivankra/hsk30: hsk30.csv (words), hsk30-chars.csv (chars)  [canonical HSK 3.0]
 * - drkameleon/complete-hsk-vocabulary: complete.min.json       [English meanings]
 *
 * Run: bun scripts/build-hsk-data.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

type WordRow = {
  ID: string;
  Simplified: string;
  Traditional: string;
  Pinyin: string;
  POS: string;
  Level: string;
};

type CharRow = {
  Hanzi: string;
  Level: string;
  WritingLevel: string;
  Traditional: string;
  Freq: string;
  Examples: string;
};

type DkEntry = {
  s: string;
  l?: string[];
  p?: string[];
  f?: Array<{ m?: string[]; i?: { y?: string } }>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "inkubasi/hsk30");
const OUT_DIR = path.join(ROOT, "public/data/hsk");
const DK_PATH = path.join(ROOT, "inkubasi/complete.min.json");

function parseCSV(text: string): Record<string, string>[] {
  const rows: Record<string, string>[] = [];
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  if (lines.length === 0) return rows;
  const headers = parseLine(lines[0]);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = parseLine(line);
    const obj: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) obj[headers[j]] = cols[j] ?? "";
    rows.push(obj);
  }
  return rows;
}

function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function normalizePinyin(input: string): string {
  return input
    .normalize("NFD")
    .replace(/u\u0308/gi, "v")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ü/g, "v")
    .replace(/u:/g, "v")
    .replace(/·/g, "")
    .replace(/\s+/g, "")
    .trim();
}

function primaryPinyin(pinyin: string): string {
  // "baba|ba" -> "baba", "di (di-er)" -> "di"
  const first = pinyin.split("|")[0] ?? pinyin;
  const noParen = first.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
  return normalizePinyin(noParen || first);
}

function splitVariants(s: string): string[] {
  return s.split("|").map((x) => x.trim()).filter(Boolean);
}

function stripParen(s: string): string {
  return s.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
}

/** Expand a hanzi+pinyin pair into alias entries with best-effort pinyin. */
function expandAliasEntries(hanzi: string, pinyin: string): Array<{ hanzi: string; p: string }> {
  const out: Array<{ hanzi: string; p: string }> = [];
  const seen = new Set<string>();
  const push = (h: string, p: string) => {
    const hh = h.trim();
    if (!hh || seen.has(hh)) return;
    seen.add(hh);
    out.push({ hanzi: hh, p });
  };

  const hParts = splitVariants(hanzi);
  const pParts = splitVariants(pinyin);

  // Full original
  push(hanzi, primaryPinyin(pinyin));

  // Each variant part paired by index (best-effort)
  for (let i = 0; i < hParts.length; i++) {
    const h = hParts[i];
    const p = pParts[i] ?? pParts[0] ?? pinyin;
    push(h, primaryPinyin(p));
    const hStripped = stripParen(h);
    const pStripped = primaryPinyin(stripParen(p));
    if (hStripped !== h) push(hStripped, pStripped || primaryPinyin(p));
  }

  // Stripped whole form
  const hWholeStripped = stripParen(hanzi);
  if (hWholeStripped !== hanzi) {
    push(hWholeStripped, primaryPinyin(stripParen(pinyin.split("|")[0] ?? pinyin)));
  }

  return out;
}

function tokenizeMeaning(meaning: string): string[] {
  const tokens = new Set<string>();
  const raw = meaning.toLowerCase().trim();
  if (!raw) return [];
  for (const part of raw.split(/[;,/()]+/)) {
    const phrase = part.trim().replace(/\s+/g, " ");
    if (phrase.length >= 2) tokens.add(phrase);
  }
  const stop = new Set(["to", "be", "a", "an", "the", "of", "in", "on", "at", "for", "or", "and", "sb", "sth", "etc"]);
  for (const word of raw.split(/[^a-z0-9'-]+/)) {
    if (word.length >= 2 && !stop.has(word)) tokens.add(word);
  }
  return [...tokens];
}

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function writeJson(file: string, data: unknown, pretty = false): void {
  writeFileSync(file, (pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)) + "\n", "utf8");
}

function main(): void {
  mkdirSync(path.join(OUT_DIR, "chars"), { recursive: true });
  mkdirSync(path.join(OUT_DIR, "words"), { recursive: true });

  const wordRows = parseCSV(readFileSync(path.join(SRC_DIR, "hsk30.csv"), "utf8")) as unknown as WordRow[];
  const charRows = parseCSV(readFileSync(path.join(SRC_DIR, "hsk30-chars.csv"), "utf8")) as unknown as CharRow[];
  const dk = readJson<DkEntry[]>(DK_PATH);

  // Meaning lookup by simplified hanzi (prefer entries that carry new-HSK levels).
  const dkBySimp = new Map<string, DkEntry>();
  for (const e of dk) {
    const hasNew = (e.l ?? []).some((x) => x.startsWith("n"));
    if (!dkBySimp.has(e.s) || hasNew) dkBySimp.set(e.s, e);
  }
  const meaningOf = (simp: string): string => {
    const e = dkBySimp.get(simp);
    return e?.f?.[0]?.m?.[0] ?? "";
  };

  // Group rows by level.
  const wordBuckets: Record<string, WordRow[]> = { "1": [], "2": [], "3": [], "4": [], "5": [], "6": [], "7-9": [] };
  for (const r of wordRows) {
    if (wordBuckets[r.Level]) wordBuckets[r.Level].push(r);
  }
  const charBuckets: Record<string, CharRow[]> = { "1": [], "2": [], "3": [], "4": [], "5": [], "6": [], "7-9": [] };
  for (const r of charRows) {
    if (charBuckets[r.Level]) charBuckets[r.Level].push(r);
  }

  // Split official 7-9 band evenly across 7/8/9 (deterministic, documented).
  const split = <T,>(arr: T[]): [T[], T[], T[]] => {
    const size = Math.ceil(arr.length / 3);
    return [arr.slice(0, size), arr.slice(size, size * 2), arr.slice(size * 2)];
  };
  const [w7, w8, w9] = split(wordBuckets["7-9"]);
  const [c7, c8, c9] = split(charBuckets["7-9"]);

  type LevelNum = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  const wordLevelRows: Array<[LevelNum, WordRow[], boolean]> = [
    [1, wordBuckets["1"], false],
    [2, wordBuckets["2"], false],
    [3, wordBuckets["3"], false],
    [4, wordBuckets["4"], false],
    [5, wordBuckets["5"], false],
    [6, wordBuckets["6"], false],
    [7, w7, true],
    [8, w8, true],
    [9, w9, true],
  ];
  const charLevelRows: Array<[LevelNum, CharRow[], boolean]> = [
    [1, charBuckets["1"], false],
    [2, charBuckets["2"], false],
    [3, charBuckets["3"], false],
    [4, charBuckets["4"], false],
    [5, charBuckets["5"], false],
    [6, charBuckets["6"], false],
    [7, c7, true],
    [8, c8, true],
    [9, c9, true],
  ];

  // Build index + meanings.
  const index: Record<string, { l: number; p: string }> = {};
  const meaningIndex: Record<string, string[]> = {};

  const addMeaningTokens = (hanzi: string, en: string) => {
    for (const token of tokenizeMeaning(en)) {
      const list = meaningIndex[token] ?? (meaningIndex[token] = []);
      if (!list.includes(hanzi)) list.push(hanzi);
    }
  };

  for (const [level, rows, isBand] of wordLevelRows) {
    const words = rows.map((r, i) => {
      const seq = i + 1;
      const hanzi = r.Simplified;
      const en = meaningOf(hanzi);
      const entry: Record<string, unknown> = {
        id: `hsk${level}-${String(seq).padStart(4, "0")}`,
        seq,
        hanzi,
        traditional: r.Traditional || hanzi,
        pinyin: r.Pinyin,
        en,
        pos: r.POS,
        level,
      };
      if (isBand) entry.band = "7-9";
      return entry;
    });

    writeJson(path.join(OUT_DIR, "words", `${level}.json`), words, true);

    for (const w of words) {
      const hanzi = String(w.hanzi);
      const pinyin = String(w.pinyin ?? "");
      // First appearance wins (lowest level). Store canonical key only;
      // alias resolution is handled by the reader's index builder.
      if (!index[hanzi]) {
        index[hanzi] = { l: level, p: primaryPinyin(pinyin) };
      } else if (!index[hanzi].p) {
        index[hanzi].p = primaryPinyin(pinyin);
      }
      const en = String(w.en ?? "");
      if (en) addMeaningTokens(hanzi, en);
    }

    console.log(`words level ${level}: ${words.length}${isBand ? " (7-9 split)" : ""}`);
  }

  // Characters: add pinyin when we know it (from index/words).
  // Also register char in index if missing (so routing works).
  for (const [level, rows, isBand] of charLevelRows) {
    const chars = rows.map((r, i) => {
      const hanzi = r.Hanzi;
      const route = index[hanzi];
      // Fallback pinyin from drkameleon when not known from words.
      let p = route?.p ?? "";
      if (!p) {
        const dkEntry = dkBySimp.get(hanzi);
        const py = dkEntry?.f?.[0]?.i?.y;
        if (py) p = primaryPinyin(py);
      }
      const entry: Record<string, unknown> = {
        id: `hsk${level}-c-${String(i + 1).padStart(4, "0")}`,
        seq: i + 1,
        hanzi,
        traditional: r.Traditional || hanzi,
        level,
      };
      if (isBand) entry.band = "7-9";
      if (p) entry.pinyin = p;
      entry.writingLevel = r.WritingLevel ? Number(r.WritingLevel) : null;
      entry.freq = r.Freq ? Number(r.Freq) : null;
      entry.examples = r.Examples || "";
      return entry;
    });

    // Ensure every char has a routing entry (first appearance wins).
    for (const c of chars) {
      const hanzi = String(c.hanzi);
      if (!index[hanzi]) {
        index[hanzi] = { l: level, p: typeof c.pinyin === "string" ? c.pinyin : "" };
      } else if (!index[hanzi].p && typeof c.pinyin === "string" && c.pinyin) {
        index[hanzi].p = c.pinyin;
      }
    }

    writeJson(path.join(OUT_DIR, "chars", `${level}.json`), chars, true);
    console.log(`chars level ${level}: ${chars.length}${isBand ? " (7-9 split)" : ""}`);
  }

  // Deterministic: sort meaning index keys and their values for stable diffs.
  const sortedMeaningIndex: Record<string, string[]> = {};
  for (const key of Object.keys(meaningIndex).sort()) {
    sortedMeaningIndex[key] = [...new Set(meaningIndex[key])].sort();
  }

  writeJson(path.join(OUT_DIR, "index.json"), index, false);
  writeJson(path.join(OUT_DIR, "meanings.json"), sortedMeaningIndex, false);

  const manifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    sources: {
      words: "ivankra/hsk30 (hsk30.csv)",
      chars: "ivankra/hsk30 (hsk30-chars.csv)",
      meanings: "drkameleon/complete-hsk-vocabulary (complete.min.json)",
    },
    counts: {
      indexEntries: Object.keys(index).length,
      meaningTokens: Object.keys(sortedMeaningIndex).length,
    },
    levels: wordLevelRows.map(([level, rows, isBand]) => ({
      level,
      words: rows.length,
      band: isBand ? "7-9" : null,
    })),
    notes: [
      "HSK 3.0 official 7-9 band is split evenly across files 7/8/9 and tagged band=7-9.",
      "index.json uses first-appearance (lowest) level per hanzi; pinyin is tone-less.",
      "meanings.json is an inverted token index for O(1) meaning lookup.",
    ],
  };
  writeJson(path.join(OUT_DIR, "manifest.json"), manifest, true);

  console.log(`index entries: ${Object.keys(index).length}`);
  console.log(`meaning tokens: ${Object.keys(sortedMeaningIndex).length}`);
}

main();

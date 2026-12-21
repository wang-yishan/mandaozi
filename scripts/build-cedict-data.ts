/**
 * Deterministic generator for public/data/cedict/*.
 *
 * Sources (downloaded into inkubasi/cedict/):
 * - MDBG CC-CEDICT (English): cedict_1_0_ts_utf-8_mdbg.txt.gz -> cedict_ts.u8
 * - CC-CIDICT (Indonesian): https://cidict.org/download/u8 -> cc_cidict.u8
 *
 * Run: bun scripts/build-cedict-data.ts
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  normalizeCedictPinyin,
  parseCedictText,
} from "../packages/business/src/cedict/parse";
import { numberedPinyinToToneMarked } from "../packages/business/src/cedict/pinyin";
import type {
  CedictCompactEntry,
  CedictIndexFile,
  CedictManifest,
} from "../packages/shared/src/cedict/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CEDICT_SRC = path.join(ROOT, "inkubasi/cedict/cedict_ts.u8");
const CIDICT_SRC = path.join(ROOT, "inkubasi/cedict/cc_cidict.u8");
const OVERRIDES_SRC = path.join(
  ROOT,
  "inkubasi/cedict/auto-translations-id.overrides.json",
);
const OUT_DIR = path.join(ROOT, "public/data/cedict");
const WORDS_DIR = path.join(OUT_DIR, "words");

const CHUNK_SIZE = 5000;
const MIN_ENTRIES = 120_000;

// Source metadata.
const SOURCE_URL =
  "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz";
const SOURCE_RELEASE = "2026-12-21 04:22:23 GMT";
const ID_SOURCE_URL = "https://cidict.org/download/u8";
const ID_SOURCE_RELEASE = "v1.29 (1795664881) - 2026-11-26";
const LICENSE = "CC-BY-SA-4.0" as const;
const LICENSE_URL = "https://creativecommons.org/licenses/by-sa/4.0/";

function ensureDir(dir: string) {
  mkdirSync(dir, { recursive: true });
}

function chunkFileName(index: number): string {
  return `${String(index).padStart(3, "0")}.json`;
}

function compareEntries(
  a: { s: string; t: string; p: string; m: string; id: string },
  b: { s: string; t: string; p: string; m: string; id: string },
): number {
  return (
    a.s.localeCompare(b.s) ||
    a.t.localeCompare(b.t) ||
    a.p.localeCompare(b.p) ||
    a.m.localeCompare(b.m) ||
    a.id.localeCompare(b.id)
  );
}

function addIndex(
  index: CedictIndexFile,
  key: string,
  location: [number, number],
) {
  const existing = index[key];
  if (existing) existing.push(location);
  else index[key] = [location];
}

type IdLookup = {
  byExact: Map<string, string>;
  byCharPair: Map<string, string[]>;
};

function buildIndonesianLookup(raw: string): IdLookup {
  const entries = parseCedictText(raw);
  const byExact = new Map<string, string>();
  const byCharPair = new Map<string, string[]>();

  for (const e of entries) {
    byExact.set(e.id, e.meaningEn);
    const key = `${e.traditional}|${e.simplified}`;
    const arr = byCharPair.get(key);
    if (arr) arr.push(e.meaningEn);
    else byCharPair.set(key, [e.meaningEn]);
  }

  return { byExact, byCharPair };
}

function resolveIndonesianMeaning(
  lookup: IdLookup,
  id: string,
  traditional: string,
  simplified: string,
): string {
  const exact = lookup.byExact.get(id);
  if (exact !== undefined) return exact;

  // Fallback: match by characters (trad|simp) when unambiguous.
  const charMatches = lookup.byCharPair.get(`${traditional}|${simplified}`);
  if (charMatches && charMatches.length === 1) return charMatches[0];

  return "";
}

function main() {
  console.log(`Reading EN: ${CEDICT_SRC} ...`);
  const enRaw = readFileSync(CEDICT_SRC, "utf8");

  console.log(`Reading ID: ${CIDICT_SRC} ...`);
  const idRaw = readFileSync(CIDICT_SRC, "utf8");

  const errors: Array<{ line: number; text: string }> = [];
  const parsed = parseCedictText(enRaw, {
    onError: (line, lineNumber) => {
      if (errors.length < 20)
        errors.push({ line: lineNumber, text: line.slice(0, 120) });
    },
  });

  if (errors.length > 0) {
    console.warn(
      `Skipped ${errors.length} malformed EN line(s) (showing up to 20):`,
    );
    for (const err of errors) console.warn(`  line ${err.line}: ${err.text}`);
  }

  console.log(`Parsed EN entries: ${parsed.length}`);
  if (parsed.length < MIN_ENTRIES) {
    throw new Error(
      `Expected at least ${MIN_ENTRIES} EN entries, got ${parsed.length}. Aborting.`,
    );
  }

  const idLookup = buildIndonesianLookup(idRaw);
  console.log(
    `Parsed ID lookup: exact=${idLookup.byExact.size} charPairs=${idLookup.byCharPair.size}`,
  );

  // Manual Indonesian overrides for entries not covered by CC-CIDICT.
  // Key format: "traditional|simplified|pinyin" (same as entry id).
  let overrides: Record<string, string> = {};
  try {
    overrides = JSON.parse(readFileSync(OVERRIDES_SRC, "utf8")) as Record<
      string,
      string
    >;
    console.log(`Loaded ID overrides: ${Object.keys(overrides).length}`);
  } catch {
    console.log("No ID overrides file found (skipping).");
  }

  let matchedExact = 0;
  let matchedChar = 0;
  let matchedOverride = 0;
  let unmatched = 0;
  const autoTranslated: Array<{
    id: string;
    s: string;
    t: string;
    p: string;
    pm: string;
    m: string;
    mi: string;
  }> = [];

  const compact: CedictCompactEntry[] = parsed
    .map((e) => {
      const exact = idLookup.byExact.get(e.id);
      let mi = "";
      if (exact !== undefined) {
        mi = exact;
        matchedExact++;
      } else {
        const charMatches = idLookup.byCharPair.get(
          `${e.traditional}|${e.simplified}`,
        );
        if (charMatches && charMatches.length === 1) {
          mi = charMatches[0];
          matchedChar++;
        } else {
          const ov = overrides[e.id];
          if (typeof ov === "string" && ov.trim().length > 0) {
            mi = ov.trim();
            matchedOverride++;
            autoTranslated.push({
              id: e.id,
              s: e.simplified,
              t: e.traditional,
              p: e.pinyin,
              pm: numberedPinyinToToneMarked(e.pinyin),
              m: e.meaningEn,
              mi,
            });
          } else {
            unmatched++;
          }
        }
      }

      return {
        id: e.id,
        s: e.simplified,
        t: e.traditional,
        p: e.pinyin,
        pm: numberedPinyinToToneMarked(e.pinyin),
        m: e.meaningEn,
        mi,
        pn: normalizeCedictPinyin(e.pinyin),
      };
    })
    .sort(compareEntries);

  console.log(
    `Translation match: exact=${matchedExact} charFallback=${matchedChar} override=${matchedOverride} unmatched=${unmatched}`,
  );

  // Rebuild output dir deterministically.
  rmSync(OUT_DIR, { recursive: true, force: true });
  ensureDir(WORDS_DIR);

  const index: CedictIndexFile = {};
  const chunkCount = Math.ceil(compact.length / CHUNK_SIZE);

  for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex++) {
    const start = chunkIndex * CHUNK_SIZE;
    const chunk = compact.slice(start, start + CHUNK_SIZE);
    const fileName = chunkFileName(chunkIndex);
    writeFileSync(path.join(WORDS_DIR, fileName), JSON.stringify(chunk));

    for (let i = 0; i < chunk.length; i++) {
      const entry = chunk[i];
      const loc: [number, number] = [chunkIndex, i];
      addIndex(index, entry.s, loc);
      if (entry.t !== entry.s) addIndex(index, entry.t, loc);
    }

    console.log(`  wrote words/${fileName} (${chunk.length} entries)`);
  }

  // Sort index keys for deterministic JSON.
  const sortedIndex: CedictIndexFile = {};
  for (const key of Object.keys(index).sort((a, b) => a.localeCompare(b))) {
    sortedIndex[key] = index[key];
  }
  writeFileSync(
    path.join(OUT_DIR, "index.json"),
    JSON.stringify(sortedIndex),
  );

  const translatedCount = matchedExact + matchedChar + matchedOverride;
  const manifest: CedictManifest = {
    source: "CC-CEDICT",
    sourceUrl: SOURCE_URL,
    indonesianSource: "CC-CIDICT (Harmony Mandarin / cidict.org)",
    indonesianSourceUrl: ID_SOURCE_URL,
    license: LICENSE,
    licenseUrl: LICENSE_URL,
    attribution:
      "English: CC-CEDICT by MDBG (https://www.mdbg.net/chinese/dictionary?page=cedict). Indonesian: CC-CIDICT (https://cidict.org), translated by Harmony Mandarin. Licensed under CC BY-SA 4.0. Indonesian meanings for entries not covered by CC-CIDICT were auto-translated for this project and are recorded in inkubasi/cedict/auto-translated-id.json.",
    release: SOURCE_RELEASE,
    indonesianRelease: ID_SOURCE_RELEASE,
    entryCount: compact.length,
    translatedCount,
    chunkSize: CHUNK_SIZE,
    chunkCount,
    generatedAt: SOURCE_RELEASE,
    files: {
      index: "index.json",
      chunksDir: "words",
    },
  };
  writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  // Record entries whose Indonesian meaning was previously missing (from CC-CIDICT)
  // and was filled by project auto-translation. Keep this as an audit trail.
  const autoReportPath = path.join(ROOT, "inkubasi/cedict/auto-translated-id.json");
  const autoReport = {
    description:
      "Entries that had no Indonesian meaning in CC-CIDICT (previously incomplete) and were auto-translated for the main dictionary data.",
    generatedAt: new Date().toISOString(),
    count: autoTranslated.length,
    entries: autoTranslated,
  };
  writeFileSync(autoReportPath, JSON.stringify(autoReport, null, 2) + "\n");
  console.log(`  auto-translated record: ${path.relative(ROOT, autoReportPath)} (${autoTranslated.length})`);

  const nihao = sortedIndex["你好"];
  const zhongguo = sortedIndex["中国"];
  console.log("");
  console.log(
    `Done. entries=${compact.length} translated=${translatedCount} (cidict=${matchedExact + matchedChar} auto=${matchedOverride}) unmatched=${unmatched} chunks=${chunkCount} indexKeys=${Object.keys(sortedIndex).length}`,
  );
  console.log(
    `  manifest: ${path.relative(ROOT, path.join(OUT_DIR, "manifest.json"))}`,
  );
  console.log(`  index:    ${path.relative(ROOT, path.join(OUT_DIR, "index.json"))}`);
  console.log(`  words:    ${path.relative(ROOT, WORDS_DIR)}/*.json`);
  console.log(`  spot-check 你好: ${nihao ? JSON.stringify(nihao) : "NOT FOUND"}`);
  console.log(
    `  spot-check 中国: ${zhongguo ? JSON.stringify(zhongguo) : "NOT FOUND"}`,
  );
}

main();

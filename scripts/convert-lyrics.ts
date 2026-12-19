/**
 * CLI adapter: convert a raw lyric file into app JSON + readable text.
 *
 * Usage:
 *   bun scripts/convert-lyrics.ts \
 *     --input data/songs/qing-fei-de-yi \
 *     --translations data/songs/qing-fei-de-yi.translations.json \
 *     --out-json packages/shared/src/playground/songs/catalog/qing-fei-de-yi/song.json \
 *     --out-txt data/songs/qing-fei-de-yi.clean.txt \
 *     --id qing-fei-de-yi --title-id 情非得已 --title-en "Qing Fei De Yi" \
 *     --artist "庾澄庆 (Harlem Yu)"
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PinyinSpellPort } from "../packages/shared/src/playground/shared/ports";
import {
  buildCleanLyricText,
  buildSongData,
} from "../packages/shared/src/playground/songs/lyrics";
import { songTranslationMapSchema } from "../packages/shared/src/playground/songs/schema";

function getArg(name: string): string | undefined {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

async function createCncharSpellPort(): Promise<PinyinSpellPort> {
  const mod = (await import("cnchar-all")) as unknown as {
    spell?: (text: string, type?: string, tone?: string) => string | string[];
    default?:
      | {
          spell?: (
            text: string,
            type?: string,
            tone?: string,
          ) => string | string[];
        }
      | ((text: string, type?: string, tone?: string) => string | string[]);
  };
  const spellFn =
    mod.spell ??
    (typeof mod.default === "function"
      ? (mod.default as (
          text: string,
          type?: string,
          tone?: string,
        ) => string | string[])
      : (
          mod.default as
            | {
                spell?: (
                  text: string,
                  type?: string,
                  tone?: string,
                ) => string | string[];
              }
            | undefined
        )?.spell);

  if (!spellFn) throw new Error("cnchar spell() not available");

  return {
    async spell(text: string): Promise<string[]> {
      const arr = spellFn(text, "array", "tone") as string[];
      if (Array.isArray(arr)) return arr.map((v) => String(v ?? ""));
      return Array.from(text).map(() => "");
    },
  };
}

async function main() {
  const input = getArg("input");
  const translationsPath = getArg("translations");
  const outJson = getArg("out-json");
  const outTxt = getArg("out-txt");
  const id = getArg("id");
  const titleId = getArg("title-id") ?? id ?? "song";
  const titleEn = getArg("title-en") ?? id ?? "song";
  const artist = getArg("artist") ?? "";

  if (!input || !translationsPath || !outJson || !outTxt || !id) {
    console.error(
      "Usage: bun scripts/convert-lyrics.ts --input <raw> --translations <json> --out-json <json> --out-txt <txt> --id <id> [--title-id ...] [--title-en ...] [--artist ...]",
    );
    process.exit(1);
  }

  const raw = await readFile(input, "utf8");
  const translations = songTranslationMapSchema.parse(
    JSON.parse(await readFile(translationsPath, "utf8")),
  );
  const spellPort = await createCncharSpellPort();

  const { song, pairs } = await buildSongData({
    raw,
    translations,
    id,
    title: { id: titleId, en: titleEn },
    artist,
    spellPort,
  });

  await mkdir(path.dirname(outJson), { recursive: true });
  await mkdir(path.dirname(outTxt), { recursive: true });
  await writeFile(outJson, `${JSON.stringify(song, null, 2)}\n`, "utf8");
  await writeFile(outTxt, buildCleanLyricText(song, pairs), "utf8");

  console.log(`Wrote ${song.lines.length} lines -> ${outJson}`);
  console.log(`Wrote clean text -> ${outTxt}`);
}

if ((import.meta as unknown as { main?: boolean }).main) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

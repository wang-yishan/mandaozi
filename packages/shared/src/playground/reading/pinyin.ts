import { toZhuyinList } from "../../hanzi/pinyin-to-zhuyin";
import type { PinyinSpellPort } from "../shared/ports";
import type { ReadingDialogLine } from "./types";

export type ReadingLineAnnotation = {
  pinyin: string[];
  zhuyin: string[];
};

export function hasPrecomputedPinyin(
  lines: readonly ReadingDialogLine[],
): boolean {
  return lines.length > 0 && lines.every((line) => Array.isArray(line.pinyin));
}

export async function buildPinyinIndex(
  lines: readonly ReadingDialogLine[],
  spellPort: PinyinSpellPort,
): Promise<Map<string, string[]>> {
  const annotations = await buildReadingAnnotationIndex(lines, spellPort);
  return new Map(
    Array.from(annotations.entries()).map(([id, value]) => [id, value.pinyin]),
  );
}

export async function buildReadingAnnotationIndex(
  lines: readonly ReadingDialogLine[],
  spellPort: PinyinSpellPort,
): Promise<Map<string, ReadingLineAnnotation>> {
  const entries = await Promise.all(
    lines.map(async (line) => {
      const pinyin = line.pinyin ?? (await spellPort.spell(line.hanzi));
      const zhuyin = line.zhuyin ?? toZhuyinList(pinyin);
      return [line.id, { pinyin, zhuyin }] as const;
    }),
  );
  return new Map(entries);
}


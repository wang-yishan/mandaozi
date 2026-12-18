import type { PinyinSpellPort } from "../shared/ports";
import type { ReadingDialogLine } from "./types";

export function hasPrecomputedPinyin(
  lines: readonly ReadingDialogLine[],
): boolean {
  return lines.length > 0 && lines.every((line) => Array.isArray(line.pinyin));
}

export async function buildPinyinIndex(
  lines: readonly ReadingDialogLine[],
  spellPort: PinyinSpellPort,
): Promise<Map<string, string[]>> {
  const entries = await Promise.all(
    lines.map(async (line) => {
      if (line.pinyin) return [line.id, line.pinyin] as const;
      const pinyin = await spellPort.spell(line.hanzi);
      return [line.id, pinyin] as const;
    }),
  );
  return new Map(entries);
}

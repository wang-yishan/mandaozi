import type { HskCharEntry, HskLevel, HskWordEntry } from "@mandaozi/shared";
import { expandHanziAliases } from "@mandaozi/shared";

export type WordLevelIndex = {
  level: HskLevel;
  entries: readonly HskWordEntry[];
  byHanzi: ReadonlyMap<string, HskWordEntry>;
  byId: ReadonlyMap<string, HskWordEntry>;
  byTraditional: ReadonlyMap<string, HskWordEntry>;
};

export type CharLevelIndex = {
  level: HskLevel;
  entries: readonly HskCharEntry[];
  byHanzi: ReadonlyMap<string, HskCharEntry>;
  byId: ReadonlyMap<string, HskCharEntry>;
  byTraditional: ReadonlyMap<string, HskCharEntry>;
};

/** Build O(1) lookup maps for a word level file. O(M). */
export function buildWordLevelIndex(level: HskLevel, entries: HskWordEntry[]): WordLevelIndex {
  const byHanzi = new Map<string, HskWordEntry>();
  const byId = new Map<string, HskWordEntry>();
  const byTraditional = new Map<string, HskWordEntry>();

  for (const entry of entries) {
    byId.set(entry.id, entry);
    for (const alias of expandHanziAliases(entry.hanzi)) {
      if (!byHanzi.has(alias)) byHanzi.set(alias, entry);
    }
    if (entry.traditional) {
      for (const alias of expandHanziAliases(entry.traditional)) {
        if (!byTraditional.has(alias)) byTraditional.set(alias, entry);
      }
    }
  }

  return { level, entries, byHanzi, byId, byTraditional };
}

/** Build O(1) lookup maps for a char level file. O(M). */
export function buildCharLevelIndex(level: HskLevel, entries: HskCharEntry[]): CharLevelIndex {
  const byHanzi = new Map<string, HskCharEntry>();
  const byId = new Map<string, HskCharEntry>();
  const byTraditional = new Map<string, HskCharEntry>();

  for (const entry of entries) {
    byId.set(entry.id, entry);
    if (!byHanzi.has(entry.hanzi)) byHanzi.set(entry.hanzi, entry);
    if (entry.traditional && !byTraditional.has(entry.traditional)) {
      byTraditional.set(entry.traditional, entry);
    }
  }

  return { level, entries, byHanzi, byId, byTraditional };
}

import type { HskIndexFile, HskRoute } from "@mandaozi/shared";
import { expandHanziAliases, normalizePinyin } from "@mandaozi/shared";

export type RouteIndex = {
  /** O(1) exact hanzi lookup (includes variant aliases). */
  byHanzi: ReadonlyMap<string, HskRoute>;
  /** O(1) exact normalized-pinyin lookup. */
  byPinyin: ReadonlyMap<string, readonly HskRoute[]>;
  /** Sorted hanzi keys (canonical + aliases) for prefix/binary search. */
  hanziKeysSorted: readonly string[];
  /** Sorted unique normalized-pinyin keys for prefix/binary search. */
  pinyinKeysSorted: readonly string[];
};

/**
 * Build in-memory route indexes from the lightweight index.json.
 *
 * Complexity: O(N * a) to build maps + O(N log N) to sort keys = O(N log N) once.
 * Memory: O(N).
 */
export function buildRouteIndex(index: HskIndexFile): RouteIndex {
  const byHanzi = new Map<string, HskRoute>();
  const byPinyin = new Map<string, HskRoute[]>();
  const pinyinKeySet = new Set<string>();

  for (const [hanzi, entry] of Object.entries(index)) {
    const primary: HskRoute = { hanzi, level: entry.l, pinyin: entry.p };

    // Alias expansion: all surface forms resolve to the same canonical route.
    // First mapping wins (canonical/earlier entry takes precedence).
    for (const alias of expandHanziAliases(hanzi)) {
      if (!byHanzi.has(alias)) {
        byHanzi.set(alias, primary);
      }
    }

    // Use the canonical route (the one byHanzi settled on) for pinyin indexing,
    // so duplicate/alias index entries don't create inconsistent route objects.
    const route = byHanzi.get(hanzi) ?? primary;

    // Handle variant pinyin like "baba|ba" and "di(di-er)".
    const pRawParts = entry.p.includes("|") ? entry.p.split("|") : [entry.p];
    for (const pRaw of pRawParts) {
      const candidates = [pRaw, pRaw.replace(/\([^)]*\)/g, "").replace(/（[^）]*）/g, "")];
      for (const cand of candidates) {
        const pKey = normalizePinyin(cand);
        if (!pKey) continue;
        pinyinKeySet.add(pKey);
        const list = byPinyin.get(pKey);
        if (list) {
          if (!list.some((r) => r.hanzi === route.hanzi)) list.push(route);
        } else {
          byPinyin.set(pKey, [route]);
        }
      }
    }
  }

  // Include aliases in sorted keys so prefix search finds "爸" (alias of "爸爸|爸").
  const hanziKeysSorted = [...byHanzi.keys()].sort();
  const pinyinKeysSorted = [...pinyinKeySet].sort();

  return { byHanzi, byPinyin, hanziKeysSorted, pinyinKeysSorted };
}

/** Lower-bound binary search: first index with keys[i] >= prefix. O(log N). */
export function lowerBound(sorted: readonly string[], prefix: string): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < prefix) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Collect keys starting with `prefix` from a sorted array.
 * O(log N + k).
 */
export function collectPrefix(
  sorted: readonly string[],
  prefix: string,
  limit: number,
): string[] {
  if (!prefix) return [];
  const start = lowerBound(sorted, prefix);
  const out: string[] = [];
  for (let i = start; i < sorted.length && out.length < limit; i++) {
    const key = sorted[i];
    if (!key.startsWith(prefix)) break;
    out.push(key);
  }
  return out;
}

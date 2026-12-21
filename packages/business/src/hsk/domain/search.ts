import type { HskMeaningIndexFile, HskRoute } from "@mandaozi/shared";
import { normalizePinyin, tokenizeMeaning } from "@mandaozi/shared";
import type { HskMeaningHit } from "../types";
import { collectPrefix, type RouteIndex } from "./route-index";

const DEFAULT_LIMIT = 20;

function clampLimit(limit: number | undefined): number {
  if (!limit || limit < 1) return DEFAULT_LIMIT;
  return Math.min(limit, 200);
}

function dedupeRoutes(routes: HskRoute[]): HskRoute[] {
  const seen = new Set<string>();
  const out: HskRoute[] = [];
  for (const r of routes) {
    if (seen.has(r.hanzi)) continue;
    seen.add(r.hanzi);
    out.push(r);
  }
  return out;
}

/** Exact normalized-pinyin lookup. O(1). */
export function findByPinyinExact(index: RouteIndex, pinyin: string): HskRoute[] {
  const key = normalizePinyin(pinyin);
  if (!key) return [];
  return [...(index.byPinyin.get(key) ?? [])];
}

/** Prefix search over pinyin keys. O(log N + k). */
export function searchPinyinPrefix(
  index: RouteIndex,
  prefix: string,
  limit?: number,
): HskRoute[] {
  const p = normalizePinyin(prefix);
  const lim = clampLimit(limit);
  if (!p) return [];

  const keys = collectPrefix(index.pinyinKeysSorted, p, lim);
  const routes: HskRoute[] = [];
  for (const key of keys) {
    const hits = index.byPinyin.get(key);
    if (!hits) continue;
    for (const hit of hits) {
      routes.push(hit);
      if (routes.length >= lim) return dedupeRoutes(routes);
    }
  }
  return dedupeRoutes(routes).slice(0, lim);
}

/** Prefix search over hanzi keys (including aliases). O(log N + k). */
export function searchHanziPrefix(
  index: RouteIndex,
  prefix: string,
  limit?: number,
): HskRoute[] {
  const q = prefix.trim();
  const lim = clampLimit(limit);
  if (!q) return [];

  const keys = collectPrefix(index.hanziKeysSorted, q, lim);
  const routes: HskRoute[] = [];
  for (const key of keys) {
    const route = index.byHanzi.get(key);
    if (route) routes.push(route);
    if (routes.length >= lim) break;
  }
  return dedupeRoutes(routes).slice(0, lim);
}

/**
 * Meaning search using a prebuilt inverted index.
 * O(1) per token lookup + O(k) to materialize results.
 */
export function searchMeaningByIndex(
  routeIndex: RouteIndex,
  meaningIndex: HskMeaningIndexFile,
  query: string,
  limit?: number,
): HskMeaningHit[] {
  const q = query.trim().toLowerCase();
  const lim = clampLimit(limit);
  if (!q) return [];

  const tokens = tokenizeMeaning(q);
  // Also try the full query as a phrase token.
  if (!tokens.includes(q)) tokens.unshift(q);

  const seen = new Set<string>();
  const out: HskMeaningHit[] = [];

  for (const token of tokens) {
    const hanziList = meaningIndex[token];
    if (!hanziList) continue;
    for (const hanzi of hanziList) {
      if (seen.has(hanzi)) continue;
      seen.add(hanzi);
      const route = routeIndex.byHanzi.get(hanzi);
      if (!route) continue;
      out.push({
        hanzi: route.hanzi,
        level: route.level,
        pinyin: route.pinyin,
      });
      if (out.length >= lim) return out;
    }
  }

  return out;
}

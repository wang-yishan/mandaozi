import type { HskLevel, HskRoute } from "@mandaozi/shared";
import type { HskAnnotatedToken } from "../types";
import type { RouteIndex } from "./route-index";

/**
 * Group hanzi strings by their HSK level.
 * O(T) lookups. Used to load each needed level file only once.
 */
export function groupByLevel(
  index: RouteIndex,
  hanziList: readonly string[],
): Map<HskLevel, string[]> {
  const out = new Map<HskLevel, string[]>();
  for (const hanzi of hanziList) {
    const route = index.byHanzi.get(hanzi);
    if (!route) continue;
    const level = route.level as HskLevel;
    const list = out.get(level);
    if (list) list.push(hanzi);
    else out.set(level, [hanzi]);
  }
  return out;
}

/**
 * Annotate text character-by-character against the HSK route index.
 *
 * Complexity: O(T) where T = number of characters in text.
 * No detail files are loaded.
 */
export function annotateText(index: RouteIndex, text: string): HskAnnotatedToken[] {
  const chars = Array.from(text);
  const out: HskAnnotatedToken[] = new Array(chars.length);
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const route: HskRoute | undefined = index.byHanzi.get(char);
    out[i] = { char, route: route ?? null };
  }
  return out;
}

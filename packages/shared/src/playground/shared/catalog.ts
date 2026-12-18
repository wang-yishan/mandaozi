import type { HanziCategory, HanziVocabItem } from "./types";

export function getCategoryById(
  categories: readonly HanziCategory[],
  id: HanziCategory["id"],
): HanziCategory | undefined {
  return categories.find((category) => category.id === id);
}

export function getAdjacentItems(
  items: readonly HanziVocabItem[],
  char: string,
): { prev: HanziVocabItem | null; next: HanziVocabItem | null; index: number } {
  const index = items.findIndex((entry) => entry.char === char);
  return {
    index,
    prev: index > 0 ? (items[index - 1] ?? null) : null,
    next:
      index >= 0 && index < items.length - 1
        ? (items[index + 1] ?? null)
        : null,
  };
}

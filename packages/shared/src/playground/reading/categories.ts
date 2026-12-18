import { HANZI_CATEGORIES } from "../shared/hanzi-vocab";
import type { ReadingCategory } from "./types";

export const READING_CATEGORIES: readonly ReadingCategory[] = [
  ...(HANZI_CATEGORIES as readonly ReadingCategory[]),
] as const;

export function getReadingCategoryById(
  id: ReadingCategory["id"],
): ReadingCategory | undefined {
  return READING_CATEGORIES.find((category) => category.id === id);
}

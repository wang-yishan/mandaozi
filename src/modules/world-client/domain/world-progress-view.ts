import type { WorldCategory } from "@/modules/world-client/constants/world";

/** P3-D: stable ref for a world category lesson page. */
export function getWorldLessonRef(categoryId: string): string {
  return `/dashboard/world/${categoryId}/lesson`;
}

/**
 * P3-D: completion check for a world category using stable refs + legacy title fallbacks.
 * TODO(P3-K/P2-H): prefer server progression view over client completedLessons mirror when available.
 */
export function isCategoryCompletedByRefs(
  category: WorldCategory,
  completedLessons: string[],
): boolean {
  const ref = getWorldLessonRef(category.id);
  if (completedLessons.includes(ref)) return true;
  return category.lessons.some((l) => completedLessons.includes(l));
}

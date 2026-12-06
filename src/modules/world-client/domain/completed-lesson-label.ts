import { WORLD_CATEGORIES } from "@/modules/world-client/constants/world";

export type CompletedLessonDisplayKind =
  | "world-lesson"
  | "legacy-title"
  | "unknown";

export interface ResolvedCompletedLessonDisplay {
  label: string;
  kind: CompletedLessonDisplayKind;
  categoryId?: string;
}

/**
 * P3-C: Centralized mapping from a stored completed lesson ref/title to display label.
 * - /dashboard/world/<categoryId>/lesson (and variants that start with that path prefix for display)
 *   map to the world category display name.
 * - Other strings are treated as legacy title labels.
 */
export function resolveCompletedLessonDisplay(
  refOrTitle: string,
): ResolvedCompletedLessonDisplay {
  if (refOrTitle.startsWith("/dashboard/world/")) {
    const parts = refOrTitle.split("/").filter(Boolean);
    // ["dashboard","world","<categoryId>", ...]
    const categoryId = parts[2];
    if (categoryId) {
      const cat = WORLD_CATEGORIES.find((c) => c.id === categoryId);
      if (cat) {
        return {
          label: `${cat.name} (World Lesson)`,
          kind: "world-lesson",
          categoryId: cat.id,
        };
      }
      return { label: refOrTitle, kind: "unknown", categoryId };
    }
    return { label: refOrTitle, kind: "unknown" };
  }
  return { label: refOrTitle, kind: "legacy-title" };
}

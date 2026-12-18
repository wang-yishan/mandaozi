export type PublishStatus =
  | "draft"
  | "published"
  | "closed"
  | "archived"
  | string;

export interface PublishedItem {
  status: PublishStatus;
}

export function isPublished(item: PublishedItem): boolean {
  return item.status === "published";
}

export function filterPublished<T extends PublishedItem>(
  items: readonly T[],
): T[] {
  return items.filter(isPublished);
}

export function canSubmitAssessment(item: PublishedItem): boolean {
  return isPublished(item);
}

export function materialStatusFromPublishFlag(
  publish: boolean,
): "draft" | "published" {
  return publish ? "published" : "draft";
}

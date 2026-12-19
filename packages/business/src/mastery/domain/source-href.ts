/** Allow only safe internal app paths for source navigation. */
export function isSafeSourceHref(
  value: string | null | undefined,
): value is string {
  if (typeof value !== "string" || !value) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return false;
}

export function toSafeSourceHref(
  sourceRef: string | null | undefined,
): string | undefined {
  return isSafeSourceHref(sourceRef) ? sourceRef : undefined;
}

/**
 * Sequential character helpers for multi-character writing practice.
 *
 * Pure functions (no React/DOM) so web and future mobile can reuse them.
 */

/** Split text into writing units (Unicode code points). */
export function toWritingCharacters(text: string): string[] {
  return Array.from(text);
}

/** Next character index, or null when already at the last character. */
export function nextCharacterIndex(
  current: number,
  total: number,
): number | null {
  const next = current + 1;
  return next >= 0 && next < total ? next : null;
}

/** Previous character index, or null when already at the first character. */
export function prevCharacterIndex(
  current: number,
  total: number,
): number | null {
  const prev = current - 1;
  return prev >= 0 && prev < total ? prev : null;
}

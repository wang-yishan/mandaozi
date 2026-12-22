export const WRITING_PROGRESS_STORAGE_KEY = "mandaozi-hsk1-writing-v1";
export const MAX_NOTE_LENGTH = 1000;

export type WritingProgress = {
  /** Unique character values the learner marked as understood. */
  doneChars: string[];
  /** Per-character personal notes, keyed by character. */
  notes: Record<string, string>;
  /** ISO timestamp of the last successful save. */
  updatedAt?: string;
};

export function createWritingProgress(): WritingProgress {
  return { doneChars: [], notes: {} };
}

function normalizeChar(char: string): string {
  return Array.from(char.trim())[0] ?? "";
}

function uniqueChars(chars: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of chars) {
    const char = normalizeChar(raw);
    if (!char || seen.has(char)) continue;
    seen.add(char);
    out.push(char);
  }
  return out;
}

export function isDone(progress: WritingProgress, char: string): boolean {
  const key = normalizeChar(char);
  return key.length > 0 && progress.doneChars.includes(key);
}

export function toggleDone(
  progress: WritingProgress,
  char: string,
  done?: boolean,
): WritingProgress {
  const key = normalizeChar(char);
  if (!key) return progress;
  const currentlyDone = progress.doneChars.includes(key);
  const nextDone = done ?? !currentlyDone;
  if (nextDone === currentlyDone) return progress;
  return {
    ...progress,
    doneChars: nextDone
      ? [...progress.doneChars, key]
      : progress.doneChars.filter((c) => c !== key),
  };
}

export function getNote(progress: WritingProgress, char: string): string {
  const key = normalizeChar(char);
  if (!key) return "";
  return progress.notes[key] ?? "";
}

export function setNote(
  progress: WritingProgress,
  char: string,
  note: string,
): WritingProgress {
  const key = normalizeChar(char);
  if (!key) return progress;
  const normalized = note.slice(0, MAX_NOTE_LENGTH);
  const existing = progress.notes[key];
  if (normalized === (existing ?? "")) return progress;

  if (normalized.trim().length === 0) {
    if (existing === undefined) return progress;
    const { [key]: _removed, ...rest } = progress.notes;
    return { ...progress, notes: rest };
  }

  return { ...progress, notes: { ...progress.notes, [key]: normalized } };
}

export function countDone(
  progress: WritingProgress,
  chars: readonly string[],
): { done: number; total: number } {
  const totalChars = uniqueChars(chars);
  const doneSet = new Set(progress.doneChars);
  let done = 0;
  for (const char of totalChars) {
    if (doneSet.has(char)) done += 1;
  }
  return { done, total: totalChars.length };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseStoredProgress(raw: string | null): WritingProgress {
  if (!raw) return createWritingProgress();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return createWritingProgress();

    const doneChars = Array.isArray(parsed.doneChars)
      ? uniqueChars(
          parsed.doneChars.filter((v): v is string => typeof v === "string"),
        )
      : [];

    const notes: Record<string, string> = {};
    if (isRecord(parsed.notes)) {
      for (const [key, value] of Object.entries(parsed.notes)) {
        const char = normalizeChar(key);
        if (!char || typeof value !== "string") continue;
        const note = value.slice(0, MAX_NOTE_LENGTH);
        if (note.trim().length === 0) continue;
        notes[char] = note;
      }
    }

    const updatedAt =
      typeof parsed.updatedAt === "string" && parsed.updatedAt.length > 0
        ? parsed.updatedAt
        : undefined;

    return { doneChars, notes, ...(updatedAt ? { updatedAt } : {}) };
  } catch {
    return createWritingProgress();
  }
}

export function withUpdatedAt(
  progress: WritingProgress,
  updatedAt = new Date().toISOString(),
): WritingProgress {
  return { ...progress, updatedAt };
}

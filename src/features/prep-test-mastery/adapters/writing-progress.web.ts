import {
  createWritingProgress,
  parseStoredProgress,
  WRITING_PROGRESS_STORAGE_KEY,
  type WritingProgress,
  withUpdatedAt,
} from "../lib/writing-progress";

export { WRITING_PROGRESS_STORAGE_KEY };

export type SaveWritingProgressResult =
  | { ok: true }
  | { ok: false; error: string };

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadWritingProgress(): WritingProgress {
  const storage = getStorage();
  if (!storage) return createWritingProgress();
  try {
    return parseStoredProgress(storage.getItem(WRITING_PROGRESS_STORAGE_KEY));
  } catch {
    return createWritingProgress();
  }
}

export function saveWritingProgress(
  progress: WritingProgress,
): SaveWritingProgressResult {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: "storage-unavailable" };
  }
  try {
    const payload = withUpdatedAt(progress);
    storage.setItem(WRITING_PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false, error: "storage-write-failed" };
  }
}

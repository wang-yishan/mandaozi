import type {
  HskCharEntry,
  HskIndexFile,
  HskLevel,
  HskMeaningIndexFile,
  HskWordEntry,
} from "@mandaozi/shared";

/** Port: loads the lightweight routing index (index.json). */
export interface HskIndexSource {
  loadIndex(): Promise<HskIndexFile>;
}

/** Port: loads per-level detail files on demand. */
export interface HskLevelSource {
  loadWords(level: HskLevel): Promise<HskWordEntry[]>;
  loadChars(level: HskLevel): Promise<HskCharEntry[]>;
}

/** Port (optional): loads a prebuilt inverted meaning index for O(1) meaning search. */
export interface HskMeaningSource {
  loadMeanings(): Promise<HskMeaningIndexFile>;
}

/**
 * Data source consumed by HskReaderService.
 * Web/mobile provide different implementations (fetch, bundled JSON, SQLite, etc.).
 */
export type HskDataSource = HskIndexSource & HskLevelSource & Partial<HskMeaningSource>;

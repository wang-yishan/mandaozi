import type {
  HskCharEntry,
  HskEntryKind,
  HskLevel,
  HskRoute,
  HskWordEntry,
} from "@mandaozi/shared";

export type HskSearchLimit = number;

export type HskWordHit = {
  route: HskRoute;
  word?: HskWordEntry;
};

export type HskCharHit = {
  route: HskRoute;
  char?: HskCharEntry;
};

export type HskMeaningHit = {
  hanzi: string;
  level: number;
  pinyin: string;
  /** Matched meaning token/source. */
  en?: string;
};

/** Result for a single character position when annotating text. */
export type HskAnnotatedToken = {
  /** The original character (or grapheme) from the input. */
  char: string;
  /** Routing info when the character is known in HSK index; null otherwise. */
  route: HskRoute | null;
};

/**
 * Read-only HSK reader contract (ISP).
 * Features/UI depend on this interface, not on the concrete service.
 */
export interface HskReader {
  /** Bootstrap the lightweight index. Idempotent. O(N) once, then O(1). */
  ready(): Promise<void>;

  // --- O(1) index lookups (after ready) ---
  getRoute(hanzi: string): HskRoute | null;
  getPinyin(hanzi: string): string | null;
  /** Exact tone-less pinyin lookup. O(1). */
  findByPinyin(pinyin: string): HskRoute[];

  // --- Lazy level detail lookups (O(1) amortized after level load) ---
  getWord(hanzi: string): Promise<HskWordEntry | null>;
  getChar(hanzi: string): Promise<HskCharEntry | null>;
  getWordById(id: string): Promise<HskWordEntry | null>;
  getLevelWords(level: HskLevel): Promise<readonly HskWordEntry[]>;
  getLevelChars(level: HskLevel): Promise<readonly HskCharEntry[]>;

  // --- Search (indexed, no full scan per keystroke after bootstrap) ---
  /** Prefix search over normalized pinyin. O(log N + k). */
  searchPinyin(prefix: string, limit?: HskSearchLimit): HskRoute[];
  /** Prefix search over hanzi keys. O(log N + k). */
  searchHanzi(prefix: string, limit?: HskSearchLimit): HskRoute[];
  /**
   * Meaning search.
   * O(1)+O(k) when a meaning index is available; falls back to O(N) scan over
   * loaded/all level data only if explicitly requested by implementation.
   */
  searchMeaning(query: string, limit?: HskSearchLimit): Promise<HskMeaningHit[]>;

  // --- Bulk / text ---
  /**
   * Annotate a text by resolving each character against the index.
   * O(T) lookups after bootstrap; does not load detail files.
   */
  annotateText(text: string): HskAnnotatedToken[];
  /**
   * Resolve many hanzi to detail entries, loading each needed level at most once.
   * O(T) route lookups + O(L_loaded).
   */
  lookupManyWords(hanziList: readonly string[]): Promise<Array<HskWordEntry | null>>;

  /** Return which level a hanzi belongs to, or null. O(1). */
  getLevel(hanzi: string): HskLevel | null;
}

export type { HskEntryKind };

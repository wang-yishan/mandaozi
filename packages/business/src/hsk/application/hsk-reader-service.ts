import type {
  HskCharEntry,
  HskLevel,
  HskMeaningIndexFile,
  HskRoute,
  HskWordEntry,
} from "@mandaozi/shared";
import { normalizePinyin } from "@mandaozi/shared";

import type { HskDataSource } from "../ports";
import type { HskAnnotatedToken, HskMeaningHit, HskReader, HskSearchLimit } from "../types";
import { annotateText, groupByLevel } from "../domain/annotate";
import { buildCharLevelIndex, buildWordLevelIndex, type CharLevelIndex, type WordLevelIndex } from "../domain/level-index";
import { buildRouteIndex, type RouteIndex } from "../domain/route-index";
import {
  findByPinyinExact,
  searchHanziPrefix,
  searchMeaningByIndex,
  searchPinyinPrefix,
} from "../domain/search";

const ALL_LEVELS: readonly HskLevel[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function assertReady(index: RouteIndex | null): RouteIndex {
  if (!index) {
    throw new Error("HskReader is not ready. Call ready() before lookup/search.");
  }
  return index;
}

function toLevel(n: number): HskLevel | null {
  return n >= 1 && n <= 9 ? (n as HskLevel) : null;
}

/**
 * Application service: indexed HSK reading/search.
 *
 * - Depends only on HskDataSource ports (DIP).
 * - Bootstraps index once (idempotent, concurrency-safe).
 * - Lazy-loads per-level detail files and caches them (per kind+level).
 * - Delegates algorithms to pure domain functions (SRP).
 */
export class HskReaderService implements HskReader {
  private readonly source: HskDataSource;

  private indexPromise: Promise<RouteIndex> | null = null;
  private index: RouteIndex | null = null;

  private readonly wordLevelPromises = new Map<HskLevel, Promise<WordLevelIndex>>();
  private readonly charLevelPromises = new Map<HskLevel, Promise<CharLevelIndex>>();
  private readonly wordLevels = new Map<HskLevel, WordLevelIndex>();
  private readonly charLevels = new Map<HskLevel, CharLevelIndex>();

  private meaningPromise: Promise<HskMeaningIndexFile | null> | null = null;
  private meaningIndex: HskMeaningIndexFile | null | undefined;

  constructor(source: HskDataSource) {
    this.source = source;
  }

  /** Bootstrap the lightweight index. Idempotent. O(N) once. */
  async ready(): Promise<void> {
    await this.ensureIndex();
  }

  private ensureIndex(): Promise<RouteIndex> {
    if (this.index) return Promise.resolve(this.index);
    if (!this.indexPromise) {
      this.indexPromise = this.source.loadIndex().then((file) => {
        const built = buildRouteIndex(file);
        this.index = built;
        return built;
      });
    }
    return this.indexPromise;
  }

  private getIndexSync(): RouteIndex {
    return assertReady(this.index);
  }

  private async ensureWordLevel(level: HskLevel): Promise<WordLevelIndex> {
    const cached = this.wordLevels.get(level);
    if (cached) return cached;
    let pending = this.wordLevelPromises.get(level);
    if (!pending) {
      pending = this.source.loadWords(level).then((entries) => {
        const built = buildWordLevelIndex(level, entries);
        this.wordLevels.set(level, built);
        return built;
      });
      this.wordLevelPromises.set(level, pending);
    }
    return pending;
  }

  private async ensureCharLevel(level: HskLevel): Promise<CharLevelIndex> {
    const cached = this.charLevels.get(level);
    if (cached) return cached;
    let pending = this.charLevelPromises.get(level);
    if (!pending) {
      pending = this.source.loadChars(level).then((entries) => {
        const built = buildCharLevelIndex(level, entries);
        this.charLevels.set(level, built);
        return built;
      });
      this.charLevelPromises.set(level, pending);
    }
    return pending;
  }

  private async ensureMeaningIndex(): Promise<HskMeaningIndexFile | null> {
    if (this.meaningIndex !== undefined) return this.meaningIndex;
    if (!this.meaningPromise) {
      this.meaningPromise = (async () => {
        if (!this.source.loadMeanings) {
          this.meaningIndex = null;
          return null;
        }
        try {
          const file = await this.source.loadMeanings();
          this.meaningIndex = file;
          return file;
        } catch {
          // Meaning index is an optional optimization; absence falls back gracefully.
          this.meaningIndex = null;
          return null;
        }
      })();
    }
    return this.meaningPromise;
  }

  // --- O(1) index lookups ---

  getRoute(hanzi: string): HskRoute | null {
    const idx = this.getIndexSync();
    return idx.byHanzi.get(hanzi) ?? null;
  }

  getPinyin(hanzi: string): string | null {
    return this.getRoute(hanzi)?.pinyin ?? null;
  }

  findByPinyin(pinyin: string): HskRoute[] {
    const idx = this.getIndexSync();
    return findByPinyinExact(idx, pinyin);
  }

  getLevel(hanzi: string): HskLevel | null {
    const route = this.getRoute(hanzi);
    if (!route) return null;
    return toLevel(route.level);
  }

  // --- Lazy level detail lookups ---

  async getWord(hanzi: string): Promise<HskWordEntry | null> {
    const idx = await this.ensureIndex();
    const route = idx.byHanzi.get(hanzi);
    if (!route) return null;
    const level = toLevel(route.level);
    if (!level) return null;
    const levelIndex = await this.ensureWordLevel(level);
    return levelIndex.byHanzi.get(hanzi) ?? null;
  }

  async getChar(hanzi: string): Promise<HskCharEntry | null> {
    const idx = await this.ensureIndex();
    const route = idx.byHanzi.get(hanzi);
    // Fast path: route tells us the level. O(1) after level load.
    if (route) {
      const level = toLevel(route.level);
      if (level) {
        const levelIndex = await this.ensureCharLevel(level);
        const found = levelIndex.byHanzi.get(hanzi);
        if (found) return found;
      }
    }
    // Fallback: character not in routing index (rare). Probe levels sequentially
    // to avoid a 9-request burst; stop at first hit.
    for (const level of ALL_LEVELS) {
      const levelIndex = await this.ensureCharLevel(level);
      const found = levelIndex.byHanzi.get(hanzi);
      if (found) return found;
    }
    return null;
  }

  async getWordById(id: string): Promise<HskWordEntry | null> {
    await this.ensureIndex();
    // ID encodes level hint: "hsk{level}-..."
    const match = /^hsk(\d)-/.exec(id);
    if (match) {
      const level = toLevel(Number(match[1]));
      if (level) {
        const levelIndex = await this.ensureWordLevel(level);
        return levelIndex.byId.get(id) ?? null;
      }
    }
    for (const level of ALL_LEVELS) {
      const levelIndex = await this.ensureWordLevel(level);
      const found = levelIndex.byId.get(id);
      if (found) return found;
    }
    return null;
  }

  async getLevelWords(level: HskLevel): Promise<readonly HskWordEntry[]> {
    const idx = await this.ensureWordLevel(level);
    return idx.entries;
  }

  async getLevelChars(level: HskLevel): Promise<readonly HskCharEntry[]> {
    const idx = await this.ensureCharLevel(level);
    return idx.entries;
  }

  // --- Search ---

  searchPinyin(prefix: string, limit?: HskSearchLimit): HskRoute[] {
    const idx = this.getIndexSync();
    return searchPinyinPrefix(idx, prefix, limit);
  }

  searchHanzi(prefix: string, limit?: HskSearchLimit): HskRoute[] {
    const idx = this.getIndexSync();
    return searchHanziPrefix(idx, prefix, limit);
  }

  async searchMeaning(query: string, limit?: HskSearchLimit): Promise<HskMeaningHit[]> {
    const idx = await this.ensureIndex();
    const meaningIndex = await this.ensureMeaningIndex();
    if (meaningIndex) {
      return searchMeaningByIndex(idx, meaningIndex, query, limit);
    }

    // Fallback (no meaning index): scan loaded word levels only (no forced network load).
    // This keeps the method safe; for full O(1)+O(k) generate meanings.json (Phase 4).
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const lim = limit && limit > 0 ? Math.min(limit, 200) : 20;
    const hits: HskMeaningHit[] = [];
    for (const level of ALL_LEVELS) {
      const cached = this.wordLevels.get(level);
      if (!cached) continue;
      for (const word of cached.entries) {
        if (!word.en.toLowerCase().includes(q)) continue;
        hits.push({ hanzi: word.hanzi, level: word.level, pinyin: normalizePinyin(word.pinyin), en: word.en });
        if (hits.length >= lim) return hits;
      }
    }
    return hits;
  }

  // --- Bulk / text ---

  annotateText(text: string): HskAnnotatedToken[] {
    const idx = this.getIndexSync();
    return annotateText(idx, text);
  }

  async lookupManyWords(hanziList: readonly string[]): Promise<Array<HskWordEntry | null>> {
    const idx = await this.ensureIndex();
    const byLevel = groupByLevel(idx, hanziList);

    // Load each needed level at most once. O(L_loaded).
    await Promise.all([...byLevel.keys()].map((level) => this.ensureWordLevel(level)));

    // Resolve in input order. O(T).
    return hanziList.map((hanzi) => {
      const route = idx.byHanzi.get(hanzi);
      if (!route) return null;
      const level = toLevel(route.level);
      if (!level) return null;
      const levelIndex = this.wordLevels.get(level);
      return levelIndex?.byHanzi.get(hanzi) ?? null;
    });
  }
}

import type {
  HskCharEntry,
  HskIndexFile,
  HskLevel,
  HskMeaningIndexFile,
  HskWordEntry,
} from "@mandaozi/shared";
import type { HskDataSource } from "@mandaozi/business/hsk";

export type StaticJsonSourceOptions = {
  /**
   * Base URL/path where HSK JSON files are served.
   * Defaults to "/data/hsk" (Next.js public folder).
   */
  basePath?: string;
  /** Optional custom fetch (useful for tests or non-browser runtimes). */
  fetchFn?: typeof fetch;
};

async function fetchJson<T>(fetchFn: typeof fetch, url: string): Promise<T> {
  const res = await fetchFn(url);
  if (!res.ok) {
    throw new Error(`HSK data fetch failed (${res.status}) for ${url}`);
  }
  return (await res.json()) as T;
}

/**
 * Web adapter: loads HSK JSON from static public files.
 * No API routes, no DB — just static JSON reads.
 */
export class StaticJsonHskSource implements HskDataSource {
  private readonly basePath: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: StaticJsonSourceOptions = {}) {
    this.basePath = (options.basePath ?? "/data/hsk").replace(/\/$/, "");
    this.fetchFn = options.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  async loadIndex(): Promise<HskIndexFile> {
    return fetchJson<HskIndexFile>(this.fetchFn, `${this.basePath}/index.json`);
  }

  async loadWords(level: HskLevel): Promise<HskWordEntry[]> {
    return fetchJson<HskWordEntry[]>(this.fetchFn, `${this.basePath}/words/${level}.json`);
  }

  async loadChars(level: HskLevel): Promise<HskCharEntry[]> {
    return fetchJson<HskCharEntry[]>(this.fetchFn, `${this.basePath}/chars/${level}.json`);
  }

  async loadMeanings(): Promise<HskMeaningIndexFile> {
    return fetchJson<HskMeaningIndexFile>(this.fetchFn, `${this.basePath}/meanings.json`);
  }
}

import { HskReaderService } from "@mandaozi/business/hsk";
import type { HskDataSource, HskReader } from "@mandaozi/business/hsk";

import { StaticJsonHskSource, type StaticJsonSourceOptions } from "./static-json-source";

export type CreateHskReaderConfig = {
  source?: HskDataSource;
  /** Used when no custom source is provided. */
  static?: StaticJsonSourceOptions;
};

/**
 * Composition root for the HSK reader.
 * Inject a custom source for tests or native; defaults to static JSON fetch.
 */
export function createHskReader(config: CreateHskReaderConfig = {}): HskReader {
  const source = config.source ?? new StaticJsonHskSource(config.static);
  return new HskReaderService(source);
}

let cachedReader: HskReader | null = null;

/** Shared default reader for the web app. */
export function getHskReader(): HskReader {
  if (!cachedReader) {
    cachedReader = createHskReader();
  }
  return cachedReader;
}

/** Test/support hook to reset the cached singleton. */
export function resetHskReaderForTests(): void {
  cachedReader = null;
}

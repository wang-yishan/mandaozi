import {
  CncharHanziInfoProvider,
  CncharHanziRenderer,
  resetCncharAdapterForTests,
} from "./cnchar-adapter";
import { HanziService } from "./hanzi-service";
import type { HanziInfoProvider, HanziRenderer } from "./ports";

export type CreateHanziServiceConfig = {
  infoProvider?: HanziInfoProvider;
  renderer?: HanziRenderer;
};

/**
 * Composition root for the Hanzi library.
 *
 * Selects the default cnchar-backed adapters unless explicit implementations
 * are injected. This keeps provider selection out of business logic (DIP) and
 * makes tests easy (inject fakes).
 */
export function createHanziService(
  config: CreateHanziServiceConfig = {},
): HanziService {
  return new HanziService({
    infoProvider: config.infoProvider ?? new CncharHanziInfoProvider(),
    renderer: config.renderer ?? new CncharHanziRenderer(),
  });
}

let cachedService: HanziService | null = null;

/**
 * Returns a shared default service for the current process.
 * Prefer `createHanziService()` when you need isolated instances (e.g. tests).
 */
export function getHanziService(): HanziService {
  if (!cachedService) {
    cachedService = createHanziService();
  }
  return cachedService;
}

/** Test/support hook to reset the cached default service and adapter loader. */
export function resetHanziServiceForTests(): void {
  cachedService = null;
  resetCncharAdapterForTests();
}

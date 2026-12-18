/**
 * Translation domain service.
 *
 * Composes namespace registry, message sources, and locale persistence.
 * Single responsibility: translate keys and orchestrate locale changes.
 * No React, no next-intl imports — pure domain logic.
 */

import type { NamespaceRegistry } from "../core/namespace-registry";
import type {
  AppLocale,
  ILocalePersistence,
  IMessageSource,
  ITranslationService,
  MessageNamespace,
} from "../core/types";

export class TranslationService implements ITranslationService {
  constructor(
    private readonly registry: NamespaceRegistry,
    private readonly persistence: ILocalePersistence,
    private readonly sourceResolver: (
      namespace: MessageNamespace,
    ) => IMessageSource | undefined,
    private readonly currentLocale: AppLocale,
  ) {
    // registry is kept for future namespace-aware resolution/validation.
    void this.registry;
  }

  get locale(): AppLocale {
    return this.currentLocale;
  }

  t(
    namespace: MessageNamespace,
    key: string,
    options?: Record<string, unknown>,
  ): string {
    const source = this.sourceResolver(namespace);
    if (!source) {
      return key;
    }
    void options;
    return String(
      (source as unknown as { [key: string]: unknown })[key] ?? key,
    );
  }

  has(namespace: MessageNamespace, _key: string): boolean {
    const source = this.sourceResolver(namespace);
    return source !== undefined;
  }

  async setLocale(next: AppLocale): Promise<void> {
    if (next === this.currentLocale) return;
    await this.persistence.savePreferred(next);
    this.persistence.writeCookie(next);
  }
}

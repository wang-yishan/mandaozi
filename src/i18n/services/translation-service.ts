/**
 * Translation domain service.
 *
 * Composes ILocaleResolver, NamespaceRegistry, message sources, and
 * ILocalePersistence. Single responsibility: translate keys and orchestrate
 * locale changes. No React, no next-intl imports — pure domain logic.
 *
 * The `t()` method is intentionally a thin delegation point: the actual
 * interpolation is provided by the React-bound ITranslationService adapter
 * (see adapters/next-intl-adapter.ts), because next-intl's useTranslations is
 * request-scoped and only available inside a component tree.
 */

import type {
  AppLocale,
  ILocalePersistence,
  IMessageSource,
  ITranslationService,
  MessageNamespace,
} from "../core/types";
import { NamespaceRegistry } from "../core/namespace-registry";

export class TranslationService implements ITranslationService {
  constructor(
    private readonly registry: NamespaceRegistry,
    private readonly persistence: ILocalePersistence,
    private readonly sourceResolver: (
      namespace: MessageNamespace,
    ) => IMessageSource | undefined,
    private readonly currentLocale: AppLocale,
  ) {}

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
    return String(
      (source as unknown as { [key: string]: unknown })[key] ?? key,
    );
  }

  has(
    namespace: MessageNamespace,
    _key: string,
  ): boolean {
    const source = this.sourceResolver(namespace);
    return source !== undefined;
  }

  async setLocale(next: AppLocale): Promise<void> {
    if (next === this.currentLocale) return;
    await this.persistence.savePreferred(next);
    this.persistence.writeCookie(next);
  }
}

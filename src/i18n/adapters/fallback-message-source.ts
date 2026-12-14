/**
 * Fallback message source.
 *
 * Wraps a primary IMessageSource and transparently falls back to a secondary
 * source when the primary throws. Fully substitutable for any IMessageSource
 * (Liskov Substitution Principle).
 *
 * Used during incremental namespace migration: a namespace whose JSON bundle
 * doesn't exist yet falls back to an empty source instead of crashing.
 */

import type { AppLocale, MessageNamespace, IMessageSource } from "../core/types";

export class FallbackMessageSource implements IMessageSource {
  constructor(
    private readonly primary: IMessageSource,
    private readonly fallback: IMessageSource,
  ) {}

  async load(
    locale: AppLocale,
    namespace: MessageNamespace,
  ): Promise<Record<string, unknown>> {
    try {
      return await this.primary.load(locale, namespace);
    } catch {
      return this.fallback.load(locale, namespace);
    }
  }

  has(
    locale: AppLocale,
    namespace: MessageNamespace,
    key: string,
  ): boolean {
    return (
      this.primary.has(locale, namespace, key) ||
      this.fallback.has(locale, namespace, key)
    );
  }
}

export class EmptyMessageSource implements IMessageSource {
  async load(): Promise<Record<string, unknown>> {
    return {};
  }

  has(): boolean {
    return false;
  }
}

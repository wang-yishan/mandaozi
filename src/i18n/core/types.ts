/**
 * Core i18n abstractions.
 *
 * High-level modules (UI) depend on these interfaces, NOT on next-intl directly.
 * This is the Dependency Inversion Principle in action: the UI layer depends on
 * abstractions, and the concrete next-intl adapter depends on the same abstractions.
 *
 * Each interface is deliberately small (Interface Segregation Principle) so a
 * component only takes what it needs: translation, locale, formatting, or persistence.
 */

import type { AppLocale } from "../routing";

export type { AppLocale };

export type MessageNamespace = string;

/** Segregated: only locale resolution and validation. */
export interface ILocaleResolver {
  resolve(requestLocale: string | null): AppLocale;
  isSupported(value: string): value is AppLocale;
}

/** Segregated: only message loading. Pluggable source (JSON, DB, API, …). */
export interface IMessageSource {
  load(
    locale: AppLocale,
    namespace: MessageNamespace,
  ): Promise<Record<string, unknown>>;
  has(locale: AppLocale, namespace: MessageNamespace, key: string): boolean;
}

/** Segregated: translation + interpolation. Components depend on this. */
export interface ITranslationService {
  t(
    namespace: MessageNamespace,
    key: string,
    options?: Record<string, unknown>,
  ): string;
  has(namespace: MessageNamespace, key: string): boolean;
  readonly locale: AppLocale;
  setLocale(next: AppLocale): Promise<void>;
}

/** Segregated: date/number formatting only. */
export interface IFormatterService {
  formatDate(
    value: Date | string | number,
    locale: AppLocale,
    options?: Intl.DateTimeFormatOptions,
  ): string;
  formatNumber(
    value: number,
    locale: AppLocale,
    options?: Intl.NumberFormatOptions,
  ): string;
}

/** Segregated: locale persistence (cookie + server action). */
export interface ILocalePersistence {
  readCookie(): string | null;
  writeCookie(value: string): void;
  savePreferred(locale: AppLocale): Promise<void>;
  getPreferred(): Promise<AppLocale | null>;
}

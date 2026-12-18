/**
 * Core i18n abstractions (platform-neutral).
 *
 * High-level modules depend on these interfaces, NOT on next-intl or any
 * framework. This is Dependency Inversion: UI/domain depend on abstractions.
 */

export const SUPPORTED_LOCALES = ["id", "en"] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "id";

export function isAppLocale(value: string): value is AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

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

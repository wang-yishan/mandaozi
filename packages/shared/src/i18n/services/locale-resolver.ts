/**
 * Locale resolver (platform-neutral).
 *
 * Validates an incoming locale string against supported locales and falls back
 * to the default. No framework dependency.
 */

import type { AppLocale, ILocaleResolver } from "../core/types";
import { DEFAULT_LOCALE, isAppLocale } from "../core/types";

export class LocaleResolver implements ILocaleResolver {
  constructor(private readonly fallback: AppLocale = DEFAULT_LOCALE) {}

  resolve(requestLocale: string | null): AppLocale {
    const requested = requestLocale ?? this.fallback;
    return isAppLocale(requested) ? requested : this.fallback;
  }

  isSupported(value: string): value is AppLocale {
    return isAppLocale(value);
  }
}

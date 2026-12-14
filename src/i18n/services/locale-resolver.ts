/**
 * Single-responsibility locale resolver.
 *
 * Only job: validate an incoming locale string against the supported locales
 * and resolve it to an AppLocale, falling back to the default. Nothing about
 * messages, rendering, or persistence lives here.
 */

import type { AppLocale, ILocaleResolver } from "../core/types";
import { hasLocale } from "next-intl";
import { routing } from "../routing";

export class LocaleResolver implements ILocaleResolver {
  resolve(requestLocale: string | null): AppLocale {
    const requested = requestLocale ?? routing.defaultLocale;
    return hasLocale(routing.locales, requested)
      ? (requested as AppLocale)
      : routing.defaultLocale;
  }

  isSupported(value: string): value is AppLocale {
    return (routing.locales as readonly string[]).includes(value);
  }
}

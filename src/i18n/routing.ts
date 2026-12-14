import { defineRouting } from "next-intl/routing";

/**
 * TO ADD A NEW LANGUAGE (one-by-one):
 * 1. Add the locale code here (e.g. "jp").
 * 2. Add Intl mapping in src/i18n/formatters.ts.
 * 3. Add message loader block in src/i18n/request.ts.
 * 4. Create src/i18n/messages/<lang>/*.json (copy from id/ as template).
 *    Start with common.json + nav.json so the UI shell appears first.
 */
export const routing = defineRouting({
  locales: ["id", "en"] as const,
  defaultLocale: "id",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

export function isAppLocale(value: string): value is AppLocale {
  return (routing.locales as readonly string[]).includes(value);
}

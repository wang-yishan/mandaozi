import { defineRouting } from "next-intl/routing";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
} from "@mandaozi/shared/i18n/core/types";

/**
 * TO ADD A NEW LANGUAGE (one-by-one):
 * 1. Add the locale code in packages/shared/src/i18n/core/types.ts.
 * 2. Add Intl mapping in packages/shared/src/i18n/formatters.ts.
 * 3. Add message loader block in src/i18n/request.ts.
 * 4. Create src/i18n/messages/<lang>/*.json (copy from id/ as template).
 *    Start with common.json + nav.json so the UI shell appears first.
 */
export const routing = defineRouting({
  locales: SUPPORTED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
});

export type { AppLocale } from "@mandaozi/shared/i18n/core/types";
export { isAppLocale } from "@mandaozi/shared/i18n/core/types";

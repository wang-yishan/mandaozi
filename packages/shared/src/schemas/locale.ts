import { z } from "zod";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "../i18n/core/types";

export const appLocaleSchema = z.enum(SUPPORTED_LOCALES);
export type AppLocaleSchema = z.infer<typeof appLocaleSchema>;

export const localePreferenceSchema = z.object({
  locale: appLocaleSchema.default(DEFAULT_LOCALE),
});
export type LocalePreference = z.infer<typeof localePreferenceSchema>;

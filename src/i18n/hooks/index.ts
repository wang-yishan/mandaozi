/**
 * Segregated i18n hooks barrel.
 *
 * Components import from here instead of next-intl directly. Each hook exposes
 * only one concern (Interface Segregation Principle).
 */

export {
  useI18n,
  useTranslation,
  useLocale,
  useSetLocale,
  useFormatter,
  I18nProvider,
  type I18nContextValue,
} from "../providers/i18n-provider";

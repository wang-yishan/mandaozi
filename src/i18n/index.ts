export { routing, isAppLocale } from "./routing";
export type { AppLocale } from "./routing";
export { messageNamespaces } from "./namespaces";
export type { MessageNamespace } from "./namespaces";
export { Link, redirect, usePathname, useRouter, getPathname } from "./navigation";
export { formatDate, formatDateTime, formatNumber, toIntlLocale } from "./formatters";

// New SOLID i18n layer (use these instead of next-intl directly)
export {
  useTranslation,
  useLocale,
  useSetLocale,
  useFormatter,
  useI18n,
  I18nProvider,
  type I18nContextValue,
} from "./hooks";
export type {
  ITranslationService,
  IFormatterService,
  ILocaleResolver,
  IMessageSource,
  ILocalePersistence,
} from "./core/types";

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  useFormatterService,
  useLocaleService,
  useTranslationService,
} from "../adapters/next-intl-adapter";
import type { AppLocale } from "../core/types";

export interface I18nContextValue {
  t: (
    namespace: string,
    key: string,
    options?: Record<string, unknown>,
  ) => string;
  has: (namespace: string, key: string) => boolean;
  locale: AppLocale;
  setLocale: (next: AppLocale) => Promise<void>;
  formatDate: (
    value: Date | string | number,
    _locale: AppLocale,
    options?: Intl.DateTimeFormatOptions,
  ) => string;
  formatNumber: (
    value: number,
    _locale: AppLocale,
    options?: Intl.NumberFormatOptions,
  ) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * React provider that wires next-intl's client provider to our context.
 *
 * Every translated component should consume useI18n() from this context,
 * never import next-intl directly.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const svc = useTranslationService();
  const fmt = useFormatterService();
  const locale = useLocaleService();
  const [, setPending] = useState(false);

  const setLocale = useCallback(
    async (next: AppLocale) => {
      if (next === locale) return;
      setPending(true);
      await svc.setLocale(next);
      setPending(false);
    },
    [locale, svc],
  );

  const value = useMemo(
    () => ({
      t: svc.t.bind(svc),
      has: svc.has.bind(svc),
      locale,
      setLocale,
      formatDate: fmt.formatDate.bind(fmt),
      formatNumber: fmt.formatNumber.bind(fmt),
    }),
    [locale, svc, fmt, setLocale],
  );

  // NOTE: This provider expects to be rendered INSIDE NextIntlClientProvider
  // (which is mounted in the root layout). It does NOT wrap NextIntlClientProvider
  // to avoid double-wrapping.
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Consumes the i18n context. Falls back to next-intl adapter when no provider.
 *
 * Hooks are called unconditionally to satisfy React Rules of Hooks.
 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  const svc = useTranslationService();
  const fmt = useFormatterService();
  const locale = useLocaleService();

  if (ctx) return ctx;

  return {
    t: svc.t.bind(svc),
    has: svc.has.bind(svc),
    locale,
    setLocale: async (next: AppLocale) => {
      await svc.setLocale(next);
    },
    formatDate: fmt.formatDate.bind(fmt),
    formatNumber: fmt.formatNumber.bind(fmt),
  };
}

/** Segregated hook: only the translation function.
 *
 * With a namespace, returns a namespaced t() with .has() (like next-intl's
 * useTranslations("ns")). Without a namespace, returns the raw t(ns, key).
 */
export function useTranslation(namespace: string): {
  (key: string, options?: Record<string, unknown>): string;
  has(key: string): boolean;
};
export function useTranslation(): (
  namespace: string,
  key: string,
  options?: Record<string, unknown>,
) => string;
export function useTranslation(namespace?: string) {
  const i18n = useI18n();
  if (!namespace) return i18n.t;
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(namespace, key, options);
  t.has = (key: string) => i18n.has(namespace, key);
  return t;
}

/** Segregated hook: only the active locale. */
export function useLocale() {
  return useI18n().locale;
}

/** Segregated hook: only the locale setter. */
export function useSetLocale() {
  return useI18n().setLocale;
}

/** Segregated hook: only formatting functions. */
export function useFormatter() {
  return {
    formatDate: useI18n().formatDate,
    formatNumber: useI18n().formatNumber,
  };
}

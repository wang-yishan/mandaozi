"use client";

/**
 * Next-Intl adapter — the single anti-corruption layer.
 *
 * This is the ONLY file in the i18n layer that imports from "next-intl".
 * It adapts next-intl's request-scoped hooks to our segregated interfaces so
 * the rest of the application never depends on next-intl directly
 * (Dependency Inversion Principle).
 */

import {
  useFormatter as nextUseFormatter,
  useLocale as nextUseLocale,
  useMessages,
} from "next-intl";
import type { IFormatterService, ITranslationService } from "../core/types";
import { usePathname, useRouter } from "../navigation";
import { type AppLocale, routing } from "../routing";

/**
 * Adapts next-intl's useMessages/useLocale to ITranslationService.
 *
 * useMessages() is called once at hook level (valid React hook usage) and
 * returns all loaded namespaces. The t()/has() methods then do a simple key
 * lookup. This covers the vast majority of translation usages (simple keys,
 * no interpolation). For the namespaced useTranslations("ns") pattern,
 * components should use the useTranslation(namespace) hook instead.
 */
export function useTranslationService(): ITranslationService {
  const pathname = usePathname();
  const router = useRouter();
  const locale = nextUseLocale() as AppLocale;
  const messages = useMessages() as Record<
    string,
    Record<string, string | undefined>
  >;

  function formatMessage(
    template: string,
    options?: Record<string, unknown>,
  ): string {
    if (!options) return template;
    // Simple ICU-style placeholder replacement: {name}, {count}, etc.
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const val = options[name];
      if (val === undefined || val === null) return match;
      return String(val);
    });
  }

  function lookup(
    obj: Record<string, unknown> | undefined,
    path: string,
  ): unknown {
    if (!obj) return undefined;
    // Direct key first (flat namespaces)
    if (Object.hasOwn(obj, path)) return obj[path];
    // Dot-path for nested namespaces (e.g. auth.login.title)
    const parts = path.split(".");
    let current: unknown = obj;
    for (const part of parts) {
      if (!current || typeof current !== "object" || Array.isArray(current)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[part];
    }
    return current;
  }

  return {
    t: (namespace, key, options) => {
      const nsMessages = messages[namespace] as
        | Record<string, unknown>
        | undefined;
      const value = lookup(nsMessages, key);
      if (value === undefined || value === null) return key;
      if (typeof value === "object") return key;
      return formatMessage(String(value), options);
    },
    has: (namespace, key) => {
      const nsMessages = messages[namespace] as
        | Record<string, unknown>
        | undefined;
      const value = lookup(nsMessages, key);
      return value !== undefined && value !== null && typeof value !== "object";
    },
    get locale(): AppLocale {
      return locale;
    },
    async setLocale(next: AppLocale): Promise<void> {
      if (next === locale) return;
      document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
      router.replace(pathname, { locale: next });
    },
  } as ITranslationService;
}

/**
 * Adapts next-intl's useFormatter to IFormatterService.
 */
export function useFormatterService(): IFormatterService {
  const f = nextUseFormatter();
  const dateTime = f.dateTime as (
    d: Date,
    o?: Intl.DateTimeFormatOptions,
  ) => string;
  const number = f.number as (
    n: number,
    o?: Intl.NumberFormatOptions,
  ) => string;
  return {
    formatDate: (
      value: Date | string | number,
      _locale: AppLocale,
      options?: Intl.DateTimeFormatOptions,
    ) => {
      const d = value instanceof Date ? value : new Date(value);
      return dateTime(d, options);
    },
    formatNumber: (
      value: number,
      _locale: AppLocale,
      options?: Intl.NumberFormatOptions,
    ) => number(value, options),
  } as IFormatterService;
}

/**
 * Returns the active AppLocale from next-intl.
 */
export function useLocaleService(): AppLocale {
  return nextUseLocale() as AppLocale;
}

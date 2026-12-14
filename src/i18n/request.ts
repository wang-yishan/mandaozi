import { headers } from "next/headers";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getNamespacesForPathname } from "./adapters/lazy-namespace-loader";
import type { MessageNamespace } from "./namespaces";
import { messageNamespaces } from "./namespaces";
import type { AppLocale } from "./routing";
import { routing } from "./routing";

type Messages = Record<string, unknown>;

// Static imports keep bundler analysis reliable (no fully-dynamic import path).
// TO ADD A NEW LANGUAGE:
// 1) Create src/i18n/messages/<lang>/*.json (copy from id/ as template)
// 2) Add locale to routing.ts (locales array)
// 3) Add Intl mapping in formatters.ts
// 4) Add a loader block below (copy an existing block and replace locale)
const loaders: Record<
  AppLocale,
  Record<MessageNamespace, () => Promise<Messages>>
> = {
  id: {
    common: () =>
      import("./messages/id/common.json").then((m) => m.default as Messages),
    nav: () =>
      import("./messages/id/nav.json").then((m) => m.default as Messages),
    auth: () =>
      import("./messages/id/auth.json").then((m) => m.default as Messages),
    landing: () =>
      import("./messages/id/landing.json").then((m) => m.default as Messages),
    classes: () =>
      import("./messages/id/classes.json").then((m) => m.default as Messages),
    courses: () =>
      import("./messages/id/courses.json").then((m) => m.default as Messages),
    dashboard: () =>
      import("./messages/id/dashboard.json").then((m) => m.default as Messages),
    profile: () =>
      import("./messages/id/profile.json").then((m) => m.default as Messages),
    onboarding: () =>
      import("./messages/id/onboarding.json").then(
        (m) => m.default as Messages,
      ),
    playground: () =>
      import("./messages/id/playground.json").then(
        (m) => m.default as Messages,
      ),
  },
  en: {
    common: () =>
      import("./messages/en/common.json").then((m) => m.default as Messages),
    nav: () =>
      import("./messages/en/nav.json").then((m) => m.default as Messages),
    auth: () =>
      import("./messages/en/auth.json").then((m) => m.default as Messages),
    landing: () =>
      import("./messages/en/landing.json").then((m) => m.default as Messages),
    classes: () =>
      import("./messages/en/classes.json").then((m) => m.default as Messages),
    courses: () =>
      import("./messages/en/courses.json").then((m) => m.default as Messages),
    dashboard: () =>
      import("./messages/en/dashboard.json").then((m) => m.default as Messages),
    profile: () =>
      import("./messages/en/profile.json").then((m) => m.default as Messages),
    onboarding: () =>
      import("./messages/en/onboarding.json").then(
        (m) => m.default as Messages,
      ),
    playground: () =>
      import("./messages/en/playground.json").then(
        (m) => m.default as Messages,
      ),
  },
};

// Fallback order for missing translations: target -> en -> id -> raw key.
// "raw key" is handled by the UI hook when a key is not found in messages.
const FALLBACK_CHAIN: readonly AppLocale[] = ["en", "id"];

async function loadNamespace(
  locale: AppLocale,
  ns: MessageNamespace,
): Promise<Messages> {
  try {
    const localeLoaders = loaders[locale] as
      | Record<string, () => Promise<Messages>>
      | undefined;
    const loader = localeLoaders?.[ns];
    if (!loader) return {};
    return await loader();
  } catch {
    // Namespace file may not exist yet during incremental migration.
    return {};
  }
}

/**
 * Merge messages with fallback order: target → en → id.
 * (Raw key fallback is handled by next-intl / our hook when a key is missing.)
 */
function mergeMessages(target: Messages, ...fallbacks: Messages[]): Messages {
  // Start from the last fallback, then overlay up to target (target wins).
  const merged: Messages = {};
  for (const fb of [...fallbacks].reverse()) {
    Object.assign(merged, fb);
  }
  // Deep-merge target over fallbacks (shallow per namespace is enough for flat JSON)
  for (const [key, value] of Object.entries(target)) {
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      merged[key] &&
      typeof merged[key] === "object" &&
      !Array.isArray(merged[key])
    ) {
      merged[key] = { ...(merged[key] as Messages), ...(value as Messages) };
    } else {
      merged[key] = value;
    }
  }
  return merged;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = hasLocale(routing.locales, requested)
    ? (requested as AppLocale)
    : routing.defaultLocale;

  // Determine which namespaces to load based on the current route.
  // Use request headers when available (set by proxy/middleware).
  // If we can't confidently detect the route, load ALL namespaces (safe fallback).
  const { pathname, detected } = await (async () => {
    try {
      const h = await headers();
      const explicit =
        h.get("x-pathname") ||
        h.get("x-next-url") ||
        h.get("next-url") ||
        h.get("x-url");
      if (explicit) {
        try {
          return {
            pathname: new URL(explicit, "http://localhost").pathname,
            detected: true,
          };
        } catch {
          return {
            pathname: explicit.startsWith("/") ? explicit : "/",
            detected: explicit.startsWith("/"),
          };
        }
      }
    } catch {
      // headers() not available in this context
    }
    return { pathname: "/", detected: false };
  })();

  const finalNamespaces = detected
    ? (() => {
        const needed = getNamespacesForPathname(pathname);
        const filtered = needed.filter((ns) =>
          (messageNamespaces as readonly string[]).includes(ns),
        );
        return filtered.length > 0 ? filtered : [...messageNamespaces];
      })()
    : [...messageNamespaces];

  const entries = await Promise.all(
    finalNamespaces.map(async (ns) => {
      const namespace = ns as MessageNamespace;
      const target = await loadNamespace(locale, namespace);

      // Build fallback messages in order: target -> en -> id (skipping target).
      const fallbacks: Messages[] = [];
      for (const fbLocale of FALLBACK_CHAIN) {
        if (fbLocale === locale) continue;
        fallbacks.push(await loadNamespace(fbLocale, namespace));
      }
      // Also ensure default locale (id) is included as final fallback if not already.
      if (locale !== "id" && !FALLBACK_CHAIN.includes("id")) {
        fallbacks.push(await loadNamespace("id", namespace));
      }

      const merged = mergeMessages(target, ...fallbacks);
      return [ns, merged] as const;
    }),
  );

  return {
    locale,
    messages: Object.fromEntries(entries),
  };
});

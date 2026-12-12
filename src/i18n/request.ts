import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import type { AppLocale } from "./routing";
import { messageNamespaces } from "./namespaces";
import type { MessageNamespace } from "./namespaces";

type Messages = Record<string, unknown>;

// Static imports keep bundler analysis reliable (no fully-dynamic import path).
const loaders: Record<AppLocale, Record<MessageNamespace, () => Promise<Messages>>> = {
  id: {
    common: () => import("./messages/id/common.json").then((m) => m.default as Messages),
    nav: () => import("./messages/id/nav.json").then((m) => m.default as Messages),
    auth: () => import("./messages/id/auth.json").then((m) => m.default as Messages),
    landing: () => import("./messages/id/landing.json").then((m) => m.default as Messages),
    classes: () => import("./messages/id/classes.json").then((m) => m.default as Messages),
    courses: () => import("./messages/id/courses.json").then((m) => m.default as Messages),
    dashboard: () => import("./messages/id/dashboard.json").then((m) => m.default as Messages),
    profile: () => import("./messages/id/profile.json").then((m) => m.default as Messages),
    onboarding: () => import("./messages/id/onboarding.json").then((m) => m.default as Messages),
  },
  en: {
    common: () => import("./messages/en/common.json").then((m) => m.default as Messages),
    nav: () => import("./messages/en/nav.json").then((m) => m.default as Messages),
    auth: () => import("./messages/en/auth.json").then((m) => m.default as Messages),
    landing: () => import("./messages/en/landing.json").then((m) => m.default as Messages),
    classes: () => import("./messages/en/classes.json").then((m) => m.default as Messages),
    courses: () => import("./messages/en/courses.json").then((m) => m.default as Messages),
    dashboard: () => import("./messages/en/dashboard.json").then((m) => m.default as Messages),
    profile: () => import("./messages/en/profile.json").then((m) => m.default as Messages),
    onboarding: () => import("./messages/en/onboarding.json").then((m) => m.default as Messages),
  },
};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = hasLocale(routing.locales, requested)
    ? (requested as AppLocale)
    : routing.defaultLocale;

  const entries = await Promise.all(
    messageNamespaces.map(async (ns) => {
      try {
        return [ns, await loaders[locale][ns]()] as const;
      } catch {
        // Namespace file may not exist yet during incremental migration.
        return [ns, {}] as const;
      }
    }),
  );

  return {
    locale,
    messages: Object.fromEntries(entries),
  };
});


import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["id", "en"] as const,
  defaultLocale: "id",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

export function isAppLocale(value: string): value is AppLocale {
  return (routing.locales as readonly string[]).includes(value);
}

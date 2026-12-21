import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mandaozi.com";

const publicPaths = [
  "/",
  "/login",
  "/signup",
  "/courses",
  "/kelas-mandarin",
  "/privacy",
  "/terms-and-conditions",
  "/contact",
  "/community-guidelines",
  "/cookie-policy",
  "/refunds",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return publicPaths.flatMap((path) => {
    const normalized = path === "/" ? "" : path;
    return routing.locales.map((locale) => ({
      url: `${BASE}/${locale}${normalized}`,
      lastModified: now,
      alternates: {
        languages: Object.fromEntries([
          ...routing.locales.map((l) => [l, `${BASE}/${l}${normalized}`]),
          ["x-default", `${BASE}/${routing.defaultLocale}${normalized}`],
        ]),
      },
    }));
  });
}

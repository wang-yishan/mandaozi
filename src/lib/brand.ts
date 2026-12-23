const DEFAULT_SITE_URL = "https://mandaozi.com";

/** Absolute site URL for assets embedded in emails (email clients can't resolve relative paths). */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

/**
 * Hosted logo URL for email templates.
 * Static PNGs in /public are the email-safe raster form of the Mandaozi mark
 * (source of truth: `src/components/shared/mandaozi-mark.tsx`).
 */
export function getBrandLogoUrl(variant: "dark" | "light" = "dark"): string {
  const file = variant === "light" ? "logo-light.png" : "logo.png";
  return `${getSiteUrl()}/${file}`;
}

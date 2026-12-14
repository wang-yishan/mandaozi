import { dark } from "./dark";
import { light } from "./light";
import { vermilion } from "./vermilion";

/**
 * Single source of truth for registered themes.
 *
 * To add a theme:
 * 1. Create src/themes/<id>/ (copy _template)
 * 2. Import it here and append to THEMES
 * 3. Add @import "./<id>/tokens.css" in src/themes/styles.css
 */
export const THEMES = [light, dark, vermilion] as const;

export type ThemeDefinition = (typeof THEMES)[number];
export type ThemeName = ThemeDefinition["id"];

export const DEFAULT_THEME: ThemeName = "light";

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === "string" && THEMES.some((t) => t.id === value);
}

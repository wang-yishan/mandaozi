/* @theme-imports:start */
import { imperial } from "./imperial";
import { ink } from "./ink";
import { jade } from "./jade";
import { vermilion } from "./vermilion";
/* @theme-imports:end */

export const THEMES = [
  /* @theme-registry:start */
  vermilion,
  jade,
  imperial,
  ink,
  /* @theme-registry:end */
] as const;
export type ThemeDefinition = (typeof THEMES)[number];
export type ThemeId = ThemeDefinition["id"];
/** @deprecated Use ThemeId */
export type ThemeName = ThemeId;

export const MODES = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof MODES)[number];
export type ResolvedMode = "light" | "dark";

export const DEFAULT_THEME: ThemeId = "vermilion";
export const DEFAULT_MODE: ThemeMode = "system";
export const DEFAULT_RESOLVED_MODE: ResolvedMode = "light";

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEMES.some((t) => t.id === value);
}
export const isThemeName = isThemeId;

export function isThemeMode(value: unknown): value is ThemeMode {
  return (
    typeof value === "string" && (MODES as readonly string[]).includes(value)
  );
}

export function resolveMode(
  mode: ThemeMode,
  prefersDark: boolean,
): ResolvedMode {
  if (mode === "system") return prefersDark ? "dark" : "light";
  return mode;
}

export function isVermilionTheme(theme: unknown): theme is "vermilion" {
  return theme === "vermilion";
}

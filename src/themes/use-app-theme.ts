"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { DEFAULT_THEME, isThemeName, type ThemeName } from "./index";

export function useAppTheme() {
  const { theme, setTheme, mounted } = useTheme();

  const activeTheme: ThemeName =
    mounted && isThemeName(theme) ? theme : DEFAULT_THEME;

  return {
    /** The active theme id (safe for SSR/hydration; defaults until mounted). */
    theme: activeTheme,
    /** Raw theme value (same as `theme` in this custom implementation). */
    rawTheme: theme,
    /** Resolved theme (same as `theme`; system mode is not supported). */
    resolvedTheme: theme,
    /** Whether the component has mounted (guards theme-dependent rendering). */
    mounted,
    setTheme: (next: ThemeName) => setTheme(next),
  } as const;
}

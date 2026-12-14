"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { DEFAULT_THEME, isThemeName, type ThemeName } from "./index";

export function useAppTheme() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme: ThemeName =
    mounted && isThemeName(theme) ? theme : DEFAULT_THEME;

  return {
    /** The active theme id (safe for SSR/hydration; defaults until mounted). */
    theme: activeTheme,
    /** Raw next-themes value (may be undefined before mount). */
    rawTheme: theme,
    /** Resolved theme from next-themes (useful when system mode is enabled). */
    resolvedTheme,
    /** Whether the component has mounted (guards theme-dependent rendering). */
    mounted,
    setTheme: (next: ThemeName) => setTheme(next),
  } as const;
}

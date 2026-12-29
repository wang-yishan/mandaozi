"use client";

import { useTheme } from "@/components/providers/theme-provider";
import {
  DEFAULT_MODE,
  DEFAULT_RESOLVED_MODE,
  DEFAULT_THEME,
  isThemeId,
  isThemeMode,
  type ResolvedMode,
  type ThemeId,
  type ThemeMode,
} from "./index";

export function useAppTheme() {
  const { theme, mode, resolvedMode, mounted, setTheme, setMode } = useTheme();

  const activeTheme: ThemeId =
    mounted && isThemeId(theme) ? theme : DEFAULT_THEME;
  const activeMode: ThemeMode =
    mounted && isThemeMode(mode) ? mode : DEFAULT_MODE;
  const activeResolved: ResolvedMode = mounted
    ? resolvedMode
    : DEFAULT_RESOLVED_MODE;

  return {
    /** Active theme id (safe for SSR/hydration). */
    theme: activeTheme,
    /** Active mode preference: light | dark | system. */
    mode: activeMode,
    /** Resolved mode after applying system preference: light | dark. */
    resolvedMode: activeResolved,
    /** Backward-compat alias for resolved mode. */
    resolvedTheme: activeResolved,
    mounted,
    setTheme: (next: ThemeId) => setTheme(next),
    setMode: (next: ThemeMode) => setMode(next),
  } as const;
}

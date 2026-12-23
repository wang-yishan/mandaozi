"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_THEME, isThemeName, type ThemeName } from "@/themes";

/** Storage key for the persisted theme preference. */
const STORAGE_KEY = "mandaozi-theme";

export interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (next: ThemeName) => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Client-side theme provider.
 *
 * Replaces next-themes because next-themes 0.4.6 injects a <script> tag
 * (dangerouslySetInnerHTML) into the React tree, which React 19 / Next.js 16
 * rejects during client hydration with:
 *   "Encountered a script tag while rendering React component."
 *
 * This provider applies the theme through the `data-theme` attribute on
 * `<html>` (a platform/browser adapter) and persists the choice in
 * localStorage. No <script> tag is emitted, so hydration stays safe.
 *
 * Business logic stays independent of Next.js: only browser DOM APIs
 * (document, localStorage) are used, and only inside a Client Component.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  /** Apply theme to the <html> element (browser platform adapter). */
  const applyTheme = useCallback(
    (next: ThemeName) => {
      if (typeof document === "undefined") return;
      document.documentElement.dataset.theme = next;
    },
    [],
  );

  // On mount: read persisted preference (or default), apply it, then mark mounted.
  useEffect(() => {
    let next: ThemeName = DEFAULT_THEME;
    if (typeof localStorage !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored && isThemeName(stored)) next = stored;
      } catch {
        // ignore storage errors
      }
    }
    applyTheme(next);
    setThemeState(next);
    setMounted(true);
  }, [applyTheme]);

  const setTheme = useCallback(
    (next: ThemeName) => {
      if (!isThemeName(next)) return;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      applyTheme(next);
      setThemeState(next);
    },
    [applyTheme],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, mounted }),
    [theme, setTheme, mounted],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/** Consumes the theme context. Falls back to defaults when no provider. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  return { theme: DEFAULT_THEME, setTheme: () => {}, mounted: false };
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_MODE,
  DEFAULT_RESOLVED_MODE,
  DEFAULT_THEME,
  isThemeId,
  isThemeMode,
  type ResolvedMode,
  resolveMode,
  type ThemeId,
  type ThemeMode,
} from "@/themes";

const STORAGE_KEY = "mandaozi-appearance";
const LEGACY_STORAGE_KEY = "mandaozi-theme";

export interface ThemeContextValue {
  theme: ThemeId;
  mode: ThemeMode;
  resolvedMode: ResolvedMode;
  mounted: boolean;
  setTheme: (next: ThemeId) => void;
  setMode: (next: ThemeMode) => void;
}

type Appearance = { theme: ThemeId; mode: ThemeMode };

const DEFAULT_APPEARANCE: Appearance = {
  theme: DEFAULT_THEME,
  mode: DEFAULT_MODE,
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function prefersDark(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyAppearance(theme: ThemeId, mode: ThemeMode): ResolvedMode {
  const resolved = resolveMode(mode, prefersDark());
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.mode = resolved;
    root.dataset.modeSetting = mode;
    root.classList.toggle("dark", resolved === "dark");
  }
  return resolved;
}

function parseAppearance(raw: unknown): Appearance | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as { theme?: unknown; mode?: unknown };
  if (!isThemeId(value.theme) || !isThemeMode(value.mode)) return null;
  return { theme: value.theme, mode: value.mode };
}

function migrateLegacyTheme(raw: string | null): Appearance | null {
  switch (raw) {
    case "light":
      return { theme: "ink", mode: "light" };
    case "dark":
      return { theme: "ink", mode: "dark" };
    case "vermilion":
      return { theme: "vermilion", mode: "light" };
    case "vermilion-dark":
      return { theme: "vermilion", mode: "dark" };
    default:
      return null;
  }
}

function readStoredAppearance(): Appearance {
  if (typeof localStorage === "undefined") return DEFAULT_APPEARANCE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = parseAppearance(JSON.parse(stored) as unknown);
      if (parsed) return parsed;
    }
    const legacy = migrateLegacyTheme(localStorage.getItem(LEGACY_STORAGE_KEY));
    if (legacy) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      return legacy;
    }
  } catch {
    // ignore storage/JSON errors
  }
  return DEFAULT_APPEARANCE;
}

function persistAppearance(next: Appearance): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Client-side Theme × Mode provider.
 *
 * Applies `data-theme`, `data-mode` (resolved), `data-mode-setting`, and the
 * `.dark` class on <html> (browser adapter). Persists a single JSON key
 * (`mandaozi-appearance`) and migrates the legacy `mandaozi-theme` key.
 * No <script> tag is injected into the React tree (React 19 hydration safe).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [resolvedMode, setResolvedMode] = useState<ResolvedMode>(
    DEFAULT_RESOLVED_MODE,
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const next = readStoredAppearance();
    const resolved = applyAppearance(next.theme, next.mode);
    setAppearance(next);
    setResolvedMode(resolved);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || appearance.mode !== "system") return;
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const resolved = resolveMode("system", mql.matches);
      if (typeof document !== "undefined") {
        document.documentElement.dataset.mode = resolved;
        document.documentElement.classList.toggle("dark", resolved === "dark");
      }
      setResolvedMode(resolved);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [appearance.mode, mounted]);

  const setTheme = useCallback((next: ThemeId) => {
    if (!isThemeId(next)) return;
    setAppearance((prev) => {
      const updated: Appearance = { theme: next, mode: prev.mode };
      persistAppearance(updated);
      setResolvedMode(applyAppearance(updated.theme, updated.mode));
      return updated;
    });
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    if (!isThemeMode(next)) return;
    setAppearance((prev) => {
      const updated: Appearance = { theme: prev.theme, mode: next };
      persistAppearance(updated);
      setResolvedMode(applyAppearance(updated.theme, updated.mode));
      return updated;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: appearance.theme,
      mode: appearance.mode,
      resolvedMode,
      mounted,
      setTheme,
      setMode,
    }),
    [
      appearance.theme,
      appearance.mode,
      resolvedMode,
      mounted,
      setTheme,
      setMode,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  return {
    theme: DEFAULT_THEME,
    mode: DEFAULT_MODE,
    resolvedMode: DEFAULT_RESOLVED_MODE,
    mounted: false,
    setTheme: () => {},
    setMode: () => {},
  };
}

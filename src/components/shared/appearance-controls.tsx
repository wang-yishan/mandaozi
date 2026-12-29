"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import type { ThemeMode } from "@/themes";
import { THEMES } from "@/themes";
import { useAppTheme } from "@/themes/use-app-theme";

const MODE_OPTIONS: { id: ThemeMode; icon: typeof Sun }[] = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
];

const MODE_FALLBACK: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export function AppearanceControls({
  compact = false,
  showTheme = true,
  showMode = true,
}: {
  compact?: boolean;
  showTheme?: boolean;
  showMode?: boolean;
}) {
  const t = useTranslation("profile");
  const { theme, mode, resolvedMode, mounted, setTheme, setMode } =
    useAppTheme();
  const activeTheme = mounted ? theme : "vermilion";
  const activeMode = mounted ? mode : "system";
  const activeResolved = mounted ? resolvedMode : "light";

  const themeLabel = (id: (typeof THEMES)[number]["id"], fallback: string) =>
    t.has(id) ? t(id) : fallback;

  const modeLabel = (id: ThemeMode) => (t.has(id) ? t(id) : MODE_FALLBACK[id]);

  const sectionLabel = (key: "theme" | "mode", fallback: string) =>
    t.has(key) ? t(key) : fallback;

  return (
    <div className={compact ? "space-y-3" : "space-y-5"}>
      {showTheme && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
            {sectionLabel("theme", "Theme")}
          </div>
          <div
            className={`mt-2 grid gap-2 ${
              compact
                ? "grid-cols-2"
                : "grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]"
            }`}
          >
            {THEMES.map((item) => {
              const active = activeTheme === item.id;
              const swatch =
                activeResolved === "dark"
                  ? item.swatch.dark
                  : item.swatch.light;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTheme(item.id)}
                  className={`min-h-[44px] rounded-2xl border px-3 py-2 text-sm font-bold transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)]/40"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[var(--line)]"
                      style={{ background: swatch }}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {themeLabel(item.id, item.label)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showMode && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
            {sectionLabel("mode", "Mode")}
          </div>
          <div className="mt-2 inline-flex rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] p-1">
            {MODE_OPTIONS.map(({ id, icon: Icon }) => {
              const active = activeMode === id;
              const label = modeLabel(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  aria-label={label}
                  title={label}
                  onClick={() => setMode(id)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-bold transition ${
                    active
                      ? "bg-[var(--surface)] text-[var(--primary)] shadow-sm"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon size={16} />
                  {!compact && <span>{label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

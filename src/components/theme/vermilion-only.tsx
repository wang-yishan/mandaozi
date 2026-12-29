"use client";

import { isVermilionTheme } from "@/themes";
import { useAppTheme } from "@/themes/use-app-theme";

/** Renders children only when the active theme is a vermilion variant. */
export function VermilionOnly({ children }: { children: React.ReactNode }) {
  const { theme, mounted } = useAppTheme();
  if (!mounted || !isVermilionTheme(theme)) return null;
  return <>{children}</>;
}

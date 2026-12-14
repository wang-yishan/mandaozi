/**
 * Route-to-namespace mapping and lazy loader.
 *
 * Loads only the namespaces required for a given pathname, not all 9 on every
 * request. This keeps payload small as languages and namespaces grow.
 *
 * Open/Closed: add a route mapping by calling registerRouteNamespaces() or
 * extending ROUTE_NAMESPACE_MAP — no changes to request.ts or services.
 */

import type { MessageNamespace } from "../core/types";

/**
 * Global namespaces always loaded (layout shell, nav, common UI).
 */
export const GLOBAL_NAMESPACES: readonly MessageNamespace[] = [
  "common",
  "nav",
] as const;

/**
 * Route prefix → namespaces. More specific prefixes should be listed first.
 * The loader matches the first prefix that applies (after stripping locale).
 */
const ROUTE_NAMESPACE_MAP: Array<{
  prefix: string;
  namespaces: readonly MessageNamespace[];
}> = [
  { prefix: "/login", namespaces: ["auth"] },
  { prefix: "/signup", namespaces: ["auth"] },
  { prefix: "/auth", namespaces: ["auth"] },
  { prefix: "/dashboard", namespaces: ["dashboard"] },
  { prefix: "/courses", namespaces: ["courses"] },
  { prefix: "/classes", namespaces: ["classes"] },
  { prefix: "/class", namespaces: ["classes"] },
  { prefix: "/kelas-mandarin", namespaces: ["classes", "landing"] },
  { prefix: "/profile", namespaces: ["profile"] },
  { prefix: "/onboarding", namespaces: ["onboarding"] },
  { prefix: "/admin", namespaces: ["dashboard", "classes", "courses"] },
  { prefix: "/features", namespaces: ["common"] },
  { prefix: "/playground", namespaces: ["playground"] },
  { prefix: "/roadmaps", namespaces: ["dashboard"] },
  { prefix: "/mastery", namespaces: ["dashboard"] },
  { prefix: "/dictionary", namespaces: ["dashboard"] },
  { prefix: "/practice", namespaces: ["dashboard"] },
  { prefix: "/", namespaces: ["landing"] }, // landing / home (root)
];

/**
 * Return the namespaces required for a given pathname.
 * Always includes GLOBAL_NAMESPACES. Dedupes while preserving order.
 */
export function getNamespacesForPathname(pathname: string): MessageNamespace[] {
  const path = normalizePathname(pathname);
  const routeNamespaces = matchRouteNamespaces(path);

  const seen = new Set<MessageNamespace>();
  const result: MessageNamespace[] = [];

  for (const ns of [...GLOBAL_NAMESPACES, ...routeNamespaces]) {
    if (!seen.has(ns)) {
      seen.add(ns);
      result.push(ns);
    }
  }

  return result;
}

/**
 * Strip locale prefix (/id, /en, /jp...) and normalize.
 */
function normalizePathname(pathname: string): string {
  // Remove leading locale segment like /id or /en
  const withoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";
  // Remove trailing slash except root
  if (withoutLocale.length > 1 && withoutLocale.endsWith("/")) {
    return withoutLocale.slice(0, -1);
  }
  return withoutLocale;
}

function matchRouteNamespaces(pathname: string): readonly MessageNamespace[] {
  // Exact root match
  if (pathname === "/") {
    const root = ROUTE_NAMESPACE_MAP.find((r) => r.prefix === "/");
    return root?.namespaces ?? [];
  }

  for (const entry of ROUTE_NAMESPACE_MAP) {
    if (entry.prefix === "/") continue;
    if (pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)) {
      return entry.namespaces;
    }
  }

  // Default: load landing + common for unknown routes (safe fallback)
  return ["landing"];
}

/**
 * Register or extend route-namespace mapping at runtime.
 * Useful for feature modules that want to declare their own namespace needs.
 */
export function registerRouteNamespaces(
  prefix: string,
  namespaces: readonly MessageNamespace[],
): void {
  const existing = ROUTE_NAMESPACE_MAP.find((r) => r.prefix === prefix);
  if (existing) {
    // Extend in place (dedupe)
    const merged = new Set([...existing.namespaces, ...namespaces]);
    (existing as { namespaces: readonly MessageNamespace[] }).namespaces =
      Array.from(merged);
    return;
  }
  // Insert before root "/" so specific prefixes win
  const rootIndex = ROUTE_NAMESPACE_MAP.findIndex((r) => r.prefix === "/");
  const entry = { prefix, namespaces };
  if (rootIndex >= 0) {
    ROUTE_NAMESPACE_MAP.splice(rootIndex, 0, entry);
  } else {
    ROUTE_NAMESPACE_MAP.push(entry);
  }
}

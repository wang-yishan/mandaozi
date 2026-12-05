/**
 * Auth constants shared across server guard and admin cookie logic.
 * Keep this file free of Next/React/DB imports.
 */

export const ADMIN_COOKIE_NAME = "mandaozi_admin";

export const ADMIN_SESSION_SCOPE = "mandaozi-admin-session-v1";

export const BETTER_AUTH_SESSION_COOKIE = "better-auth.session_token";
export const BETTER_AUTH_SESSION_COOKIE_SECURE =
  "__Secure-better-auth.session_token";

/**
 * Public paths that do not require a user session.
 * Used by the single route guard (proxy).
 */
export const PUBLIC_PATH_PREFIXES = [
  "/login",
  "/signup",
  "/api/auth",
  "/class",
  "/kelas-intensive",
  "/courses",
] as const;

/**
 * App route prefixes protected by the user session guard.
 * (Kept as reference; the proxy guards everything except public paths.)
 */
export const PROTECTED_APP_PREFIXES = [
  "/home",
  "/dictionary",
  "/features",
  "/mastery",
  "/my-classes",
  "/onboarding",
  "/practice",
  "/profile",
  "/roadmaps",
  "/world",
] as const;

export const ADMIN_ROLES = ["admin", "owner"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

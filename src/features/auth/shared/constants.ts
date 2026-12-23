/**
 * Auth constants shared across server guard and admin cookie logic.
 * Keep this file free of Next/React/DB imports.
 */

/**
 * Legacy admin HMAC cookie. It is no longer an authorization source; it is only
 * kept so old browsers can have the stale cookie deleted on login/logout.
 */
export const ADMIN_COOKIE_NAME = "mandaozi_admin";

export const ADMIN_SESSION_SCOPE = "mandaozi-admin-session-v1";

/** Admin sessions expire faster than regular user sessions (stateful). */
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12;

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
  "/kelas-mandarin",
  "/courses",
  "/playground",
  "/pricing",
  "/privacy",
  "/terms-and-conditions",
  "/contact",
  "/community-guidelines",
  "/community-preview",
  "/cookie-policy",
  "/refunds",
] as const;

/**
 * App route prefixes protected by the user session guard.
 * (Kept as reference; the proxy guards everything except public paths.)
 */
export const PROTECTED_APP_PREFIXES = [
  "/dashboard",
  "/features",
  "/onboarding",
  "/profile",
] as const;

export const ADMIN_ROLES = ["admin", "owner"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

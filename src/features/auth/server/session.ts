import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, isAdminCookieValid } from "./admin/crypto";
import { isAuthSystemActive } from "./auth-system";
import { auth } from "./config";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Requires an authenticated user session.
 * When AUTH_SYSTEM is NONACTIVE, returns the current session (nullable) without redirecting.
 * When active and no user session exists, allows through only if a valid admin cookie is present
 * (returns null) — this preserves the existing admin-on-user-routes coupling; otherwise redirects to /login.
 */
export async function requireServerSession(next?: string) {
  if (!isAuthSystemActive()) {
    return getServerSession();
  }
  const session = await getServerSession();
  if (!session) {
    const cookieStore = await cookies();
    const hasAdminAccess = isAdminCookieValid(
      cookieStore.get(ADMIN_COOKIE_NAME)?.value,
    );
    if (hasAdminAccess) return null;
    const target = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
    redirect(target);
  }
  return session;
}

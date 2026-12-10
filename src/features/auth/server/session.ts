import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAuthSystemActive } from "./auth-system";
import { auth } from "./config";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Requires an authenticated session.
 * When AUTH_SYSTEM is NONACTIVE, returns the current session (nullable) without redirecting.
 * Admin sessions are regular Better Auth sessions with an admin role, so they are
 * accepted here without any legacy HMAC cookie bypass.
 */
export async function requireServerSession(next?: string) {
  if (!isAuthSystemActive()) {
    return getServerSession();
  }
  const session = await getServerSession();
  if (!session) {
    const target = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
    redirect(target);
  }
  return session;
}

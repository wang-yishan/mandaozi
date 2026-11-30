import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, isAdminCookieValid } from "@/lib/admin-auth";
import { auth } from "@/lib/auth";
import { isAuthSystemActive } from "@/lib/auth-system";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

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

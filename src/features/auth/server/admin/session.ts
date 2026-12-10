import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { adminUsers, users } from "@/db/schema";
import { auth } from "../config";
import { isAdminRole } from "./helpers";

export { isAdminRole } from "./helpers";

export type CurrentAdmin = {
  id: string;
  username: string;
  displayName: string;
  role: string;
  mustChangePassword: boolean;
};

function isMissingUserColumn(message: string) {
  return (
    message.includes("no such column: users.username") ||
    message.includes("no such column: users.role") ||
    message.includes("no such column: users.must_change_password")
  );
}

/**
 * Resolve a Better Auth session user id to an admin identity.
 *
 * Session-first: the Better Auth session (cookie or bearer session token) is
 * the single source of truth. We intentionally do NOT fall back to the legacy
 * HMAC `mandaozi_admin` cookie here, because that would let a revoked admin
 * session come back to life and break "single active admin session".
 */
async function resolveAdminFromSession(
  sessionUserId: string,
): Promise<CurrentAdmin | null> {
  try {
    const row = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.name,
        role: users.role,
        mustChangePassword: users.mustChangePassword,
      })
      .from(users)
      .where(eq(users.id, sessionUserId))
      .get();

    if (row) {
      if (!isAdminRole(row.role)) return null;
      return {
        id: row.id,
        username: row.username ?? "",
        displayName: row.displayName,
        role: row.role,
        mustChangePassword: Boolean(row.mustChangePassword),
      };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!isMissingUserColumn(message)) throw error;
    // Legacy schema without username/role columns -> try admin_users below.
  }

  // Legacy bridge: databases where the admin only exists in `admin_users`.
  // Keyed by the session user id (never by a cookie), so revocation still works.
  try {
    const legacy = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        displayName: adminUsers.displayName,
        role: adminUsers.role,
        mustChangePassword: adminUsers.mustChangePassword,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, sessionUserId))
      .get();

    if (!legacy || !isAdminRole(legacy.role)) return null;
    return {
      id: legacy.id,
      username: legacy.username ?? "",
      displayName: legacy.displayName,
      role: legacy.role,
      mustChangePassword: Boolean(legacy.mustChangePassword),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("no such table: admin_users")) return null;
    throw error;
  }
}

/**
 * Current admin derived ONLY from a valid Better Auth session.
 * Returns null when there is no session, or the session user is not admin/owner.
 */
export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return null;
    return resolveAdminFromSession(session.user.id);
  } catch {
    return null;
  }
}

export async function getAdminAuthState(): Promise<boolean> {
  return (await getCurrentAdmin()) !== null;
}

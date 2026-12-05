import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { adminUsers, users } from "@/db/schema";
import { auth } from "../config";
import {
  ADMIN_COOKIE_NAME,
  getAdminIdFromSessionCookie,
  isAdminCookieValid,
} from "./crypto";
import { isAdminRole, upsertAdminUserFromLegacy } from "./helpers";

export { isAdminRole } from "./helpers";

export async function getAdminAuthState() {
  const cookieStore = await cookies();
  const hasAdminCookie = isAdminCookieValid(
    cookieStore.get(ADMIN_COOKIE_NAME)?.value,
  );

  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user?.id) {
      const row = await db
        .select({ role: users.role })
        .from(users)
        .where(eq(users.id, session.user.id))
        .get();
      return isAdminRole(row?.role);
    }
  } catch {
    return hasAdminCookie;
  }

  return hasAdminCookie;
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const adminId = getAdminIdFromSessionCookie(
    cookieStore.get(ADMIN_COOKIE_NAME)?.value,
  );
  if (!adminId) return null;

  try {
    const userAdmin = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.name,
        role: users.role,
        mustChangePassword: users.mustChangePassword,
      })
      .from(users)
      .where(eq(users.id, adminId))
      .get();
    if (userAdmin && isAdminRole(userAdmin.role)) {
      return {
        id: userAdmin.id,
        username: userAdmin.username ?? "",
        displayName: userAdmin.displayName,
        role: userAdmin.role,
        mustChangePassword: Boolean(userAdmin.mustChangePassword),
      };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const missingUserCols =
      message.includes("no such column: users.username") ||
      message.includes("no such column: users.role") ||
      message.includes("no such column: users.must_change_password");
    if (!missingUserCols) throw error;
  }

  // Legacy fallback: read from admin_users then auto-migrate into users
  try {
    const legacy = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        displayName: adminUsers.displayName,
        role: adminUsers.role,
        mustChangePassword: adminUsers.mustChangePassword,
        passwordHash: adminUsers.passwordHash,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, adminId))
      .get();
    if (!legacy) return null;
    const migratedId = await upsertAdminUserFromLegacy({
      id: legacy.id,
      username: legacy.username,
      passwordHash: legacy.passwordHash,
      displayName: legacy.displayName,
      role: legacy.role,
      mustChangePassword: Boolean(legacy.mustChangePassword),
    });
    const u = await db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.name,
        role: users.role,
        mustChangePassword: users.mustChangePassword,
      })
      .from(users)
      .where(eq(users.id, migratedId))
      .get();
    if (!u || !isAdminRole(u.role)) return null;
    return {
      id: u.id,
      username: u.username ?? "",
      displayName: u.displayName,
      role: u.role,
      mustChangePassword: Boolean(u.mustChangePassword),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("no such table: admin_users")) {
      return null;
    }
    throw error;
  }
}

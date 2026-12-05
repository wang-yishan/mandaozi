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
  // Primary: require a Better Auth session (cookie or JWT/bearer) for admin.
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) return false;
    const row = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, session.user.id))
      .get();
    return isAdminRole(row?.role);
  } catch {
    // Legacy fallback: if session/role lookup is unavailable, fall back to admin cookie.
    const cookieStore = await cookies();
    return isAdminCookieValid(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  }
}

export async function getCurrentAdmin() {
  // Primary: Better Auth session (supports cookie session and JWT/bearer token).
  // This makes the JWT/session the source of truth for "admin is logged in".
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user?.id) {
      return null;
    }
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
        .where(eq(users.id, session.user.id))
        .get();
      if (row && isAdminRole(row.role)) {
        return {
          id: row.id,
          username: row.username ?? "",
          displayName: row.displayName,
          role: row.role,
          mustChangePassword: Boolean(row.mustChangePassword),
        };
      }
      // Valid session but not an admin role.
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const missingUserCols =
        message.includes("no such column: users.username") ||
        message.includes("no such column: users.role") ||
        message.includes("no such column: users.must_change_password");
      if (!missingUserCols) throw error;
      // Missing columns (legacy DB) -> fall through to cookie fallback.
    }
  } catch {
    // Session lookup failed -> fall through to cookie fallback.
  }

  // Fallback: legacy admin cookie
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

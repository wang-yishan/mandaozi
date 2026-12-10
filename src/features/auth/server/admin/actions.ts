"use server";

import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminUsers, users } from "@/db/schema";
import { ADMIN_SESSION_TTL_SECONDS } from "../../shared/constants";
import { auth } from "../config";
import { ADMIN_COOKIE_NAME, hashAdminPassword } from "./crypto";
import {
  createBetterAuthSession,
  isAdminRole,
  revokeAllSessionsForUser,
  upsertAdminUserFromLegacy,
} from "./helpers";
import { getCurrentAdmin } from "./session";

export async function adminLoginAction(username: string, password: string) {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password) {
    return { ok: false as const, error: "Username dan password wajib diisi." };
  }

  let adminUser:
    | {
        id: string;
        passwordHash: string | null;
        mustChangePassword: boolean;
        role: string;
        username: string | null;
        name: string;
      }
    | undefined;

  try {
    adminUser = await db
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        mustChangePassword: users.mustChangePassword,
        role: users.role,
        username: users.username,
        name: users.name,
      })
      .from(users)
      .where(eq(users.username, normalizedUsername))
      .get();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes("no such column: users.username") ||
      message.includes("no such column: users.role") ||
      message.includes("no such column: users.must_change_password") ||
      message.includes("no such column: users.password_hash")
    ) {
      adminUser = undefined;
    } else {
      throw error;
    }
  }

  let resolvedUserId: string | null = null;
  let mustChangePassword = false;

  if (adminUser && isAdminRole(adminUser.role)) {
    if (
      !adminUser.passwordHash ||
      adminUser.passwordHash !== hashAdminPassword(password)
    ) {
      return { ok: false as const, error: "Username atau password salah." };
    }
    resolvedUserId = adminUser.id;
    mustChangePassword = Boolean(adminUser.mustChangePassword);
  } else {
    let legacy:
      | {
          id: string;
          username: string;
          passwordHash: string;
          displayName: string;
          role: string;
          mustChangePassword: boolean;
        }
      | undefined;
    try {
      legacy = await db
        .select({
          id: adminUsers.id,
          username: adminUsers.username,
          passwordHash: adminUsers.passwordHash,
          displayName: adminUsers.displayName,
          role: adminUsers.role,
          mustChangePassword: adminUsers.mustChangePassword,
        })
        .from(adminUsers)
        .where(eq(adminUsers.username, normalizedUsername))
        .get();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("no such table: admin_users")) {
        return {
          ok: false as const,
          error:
            "Tabel admin_users belum ada di database yang dipakai aplikasi. Jalankan db:push dan db:seed pada environment yang sama.",
        };
      }
      throw error;
    }

    if (!legacy || legacy.passwordHash !== hashAdminPassword(password)) {
      return { ok: false as const, error: "Username atau password salah." };
    }

    const migratedUserId = await upsertAdminUserFromLegacy(legacy);
    resolvedUserId = migratedUserId;
    // Source of truth is users after migration
    const migrated = await db
      .select({ mustChangePassword: users.mustChangePassword })
      .from(users)
      .where(eq(users.id, migratedUserId))
      .get();
    mustChangePassword = Boolean(migrated?.mustChangePassword);
  }

  if (!resolvedUserId) {
    return { ok: false as const, error: "Username atau password salah." };
  }

  // Admin and regular users are mutually exclusive on one browser: end whatever
  // session is currently active here before starting the admin session.
  try {
    const existing = await auth.api.getSession({ headers: await headers() });
    if (existing?.user?.id) {
      await auth.api.signOut({ headers: await headers() });
    }
  } catch {
    // Ignore; the new admin session replaces the cookie anyway.
  }

  // Single active admin session: revoke every previous session for this admin so
  // a login on another browser/device invalidates the earlier one.
  await revokeAllSessionsForUser(resolvedUserId);

  await createBetterAuthSession(resolvedUserId, {
    expiresInSeconds: ADMIN_SESSION_TTL_SECONDS,
  });

  // Clean up the legacy HMAC cookie (no longer an authorization source).
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);

  return { ok: true as const, mustChangePassword };
}

export async function adminLogoutAction(_formData?: FormData) {
  const cookieStore = await cookies();

  // Only end the session when it actually belongs to an admin. This prevents an
  // admin logout from killing a regular user session on the same browser.
  const admin = await getCurrentAdmin();
  if (admin) {
    try {
      await auth.api.signOut({ headers: await headers() });
    } catch {
      cookieStore.delete("better-auth.session_token");
      cookieStore.delete("__Secure-better-auth.session_token");
    }
  }

  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}

export async function adminChangePasswordAction(
  currentPassword: string,
  newPassword: string,
) {
  const currentAdmin = await getCurrentAdmin();
  if (!currentAdmin) {
    return { ok: false as const, error: "UNAUTHORIZED" as const };
  }

  if (newPassword.length < 4) {
    return {
      ok: false as const,
      error: "Password baru minimal 4 karakter." as const,
    };
  }

  if (currentPassword === newPassword) {
    return {
      ok: false as const,
      error: "Password baru harus berbeda." as const,
    };
  }

  const now = new Date();
  const nextHash = hashAdminPassword(newPassword);

  let userRow:
    | {
        id: string;
        passwordHash: string | null;
        role: string;
        username: string | null;
      }
    | undefined;
  try {
    userRow = await db
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        role: users.role,
        username: users.username,
      })
      .from(users)
      .where(eq(users.id, currentAdmin.id))
      .get();
  } catch {
    userRow = undefined;
  }

  if (userRow && isAdminRole(userRow.role)) {
    if (
      !userRow.passwordHash ||
      userRow.passwordHash !== hashAdminPassword(currentPassword)
    ) {
      return { ok: false as const, error: "Password saat ini salah." as const };
    }

    await db
      .update(users)
      .set({
        passwordHash: nextHash,
        mustChangePassword: false,
        updatedAt: now,
      })
      .where(eq(users.id, currentAdmin.id))
      .run();

    // Sync legacy admin_users: try by id first, then by username (if known)
    await db
      .update(adminUsers)
      .set({
        passwordHash: nextHash,
        mustChangePassword: false,
        updatedAt: now,
      })
      .where(eq(adminUsers.id, currentAdmin.id))
      .run();
    const uname = (userRow.username ?? currentAdmin.username ?? "").trim();
    if (uname) {
      await db
        .update(adminUsers)
        .set({
          passwordHash: nextHash,
          mustChangePassword: false,
          updatedAt: now,
        })
        .where(eq(adminUsers.username, uname))
        .run();
    }

    return { ok: true as const };
  }

  const row = await db
    .select({ passwordHash: adminUsers.passwordHash })
    .from(adminUsers)
    .where(eq(adminUsers.id, currentAdmin.id))
    .get();

  if (!row || row.passwordHash !== hashAdminPassword(currentPassword)) {
    return { ok: false as const, error: "Password saat ini salah." as const };
  }

  await db
    .update(adminUsers)
    .set({
      passwordHash: nextHash,
      mustChangePassword: false,
      updatedAt: now,
    })
    .where(eq(adminUsers.id, currentAdmin.id))
    .run();

  // Best-effort sync to users table if it exists for this admin id
  try {
    await db
      .update(users)
      .set({
        passwordHash: nextHash,
        mustChangePassword: false,
        updatedAt: now,
      })
      .where(eq(users.id, currentAdmin.id))
      .run();
  } catch {
    // ignore if users table/columns not present
  }

  return { ok: true as const };
}

"use server";

import { makeSignature } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminUsers, userProfiles, userProgress, users } from "@/db/schema";
import {
  ADMIN_COOKIE_NAME,
  getAdminIdFromSessionCookie,
  getAdminSessionToken,
  hashAdminPassword,
  isAdminCookieValid,
} from "@/lib/admin-auth";
import { auth } from "@/lib/auth";

async function ensureUserRows(userId: string, now: Date) {
  await db
    .insert(userProfiles)
    .values({ userId, updatedAt: now })
    .onConflictDoNothing()
    .run();
  await db
    .insert(userProgress)
    .values({ userId, updatedAt: now })
    .onConflictDoNothing()
    .run();
}

function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "owner";
}

async function createBetterAuthSession(userId: string) {
  const ctx = await auth.$context;
  const session = await ctx.internalAdapter.createSession(userId, false);
  const signedToken = `${session.token}.${await makeSignature(session.token, ctx.secret)}`;
  const cookieStore = await cookies();
  const cookie = ctx.authCookies.sessionToken;
  const sameSiteRaw = cookie.attributes.sameSite;
  const sameSite =
    typeof sameSiteRaw === "string"
      ? (sameSiteRaw.toLowerCase() as "lax" | "strict" | "none")
      : sameSiteRaw;
  cookieStore.set(cookie.name, signedToken, {
    ...cookie.attributes,
    sameSite,
    maxAge: cookie.attributes.maxAge ?? 60 * 60 * 24 * 7,
  });
  return session;
}

async function upsertAdminUserFromLegacy(legacy: {
  id: string;
  username: string;
  passwordHash: string;
  displayName: string;
  role: string;
  mustChangePassword: boolean;
}) {
  const now = new Date();
  const email = `${legacy.username}@admin.mandaozi.local`;
  const existingByUsername = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, legacy.username))
    .get();

  const userId = existingByUsername?.id ?? legacy.id;

  await db
    .insert(users)
    .values({
      id: userId,
      name: legacy.displayName || legacy.username,
      email,
      emailVerified: true,
      username: legacy.username,
      role: legacy.role || "admin",
      mustChangePassword: Boolean(legacy.mustChangePassword),
      passwordHash: legacy.passwordHash,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        name: legacy.displayName || legacy.username,
        username: legacy.username,
        role: legacy.role || "admin",
        mustChangePassword: Boolean(legacy.mustChangePassword),
        passwordHash: legacy.passwordHash,
        updatedAt: now,
      },
    })
    .run();

  await ensureUserRows(userId, now);
  return userId;
}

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

    resolvedUserId = await upsertAdminUserFromLegacy(legacy);
    mustChangePassword = Boolean(legacy.mustChangePassword);
  }

  if (!resolvedUserId) {
    return { ok: false as const, error: "Username atau password salah." };
  }

  await createBetterAuthSession(resolvedUserId);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, getAdminSessionToken(resolvedUserId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { ok: true as const, mustChangePassword };
}

export async function adminLogoutAction(_formData?: FormData) {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch {
    cookieStore.delete("better-auth.session_token");
    cookieStore.delete("__Secure-better-auth.session_token");
  }
  redirect("/admin/login");
}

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
      .where(eq(adminUsers.id, adminId))
      .get();
    if (!legacy) return null;
    return {
      ...legacy,
      mustChangePassword: Boolean(legacy.mustChangePassword),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("no such table: admin_users")) {
      return null;
    }
    throw error;
  }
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
    | { id: string; passwordHash: string | null; role: string }
    | undefined;
  try {
    userRow = await db
      .select({
        id: users.id,
        passwordHash: users.passwordHash,
        role: users.role,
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

    await db
      .update(adminUsers)
      .set({
        passwordHash: nextHash,
        mustChangePassword: false,
        updatedAt: now,
      })
      .where(eq(adminUsers.username, currentAdmin.username))
      .run();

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

  return { ok: true as const };
}

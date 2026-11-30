"use server";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  ADMIN_COOKIE_NAME,
  getAdminIdFromSessionCookie,
  getAdminSessionToken,
  hashAdminPassword,
  isAdminCookieValid,
} from "@/lib/admin-auth";

export async function adminLoginAction(username: string, password: string) {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password) {
    return { ok: false as const, error: "Username dan password wajib diisi." };
  }

  let admin:
    | {
        id: string;
        passwordHash: string;
        mustChangePassword: boolean;
      }
    | undefined;
  try {
    admin = await db
      .select({
        id: adminUsers.id,
        passwordHash: adminUsers.passwordHash,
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

  if (!admin || admin.passwordHash !== hashAdminPassword(password)) {
    return { ok: false as const, error: "Username atau password salah." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, getAdminSessionToken(admin.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return {
    ok: true as const,
    mustChangePassword: Boolean(admin.mustChangePassword),
  };
}

export async function adminLogoutAction(_formData?: FormData) {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}

export async function getAdminAuthState() {
  const cookieStore = await cookies();
  return isAdminCookieValid(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const adminId = getAdminIdFromSessionCookie(
    cookieStore.get(ADMIN_COOKIE_NAME)?.value,
  );
  if (!adminId) return null;

  let admin:
    | {
        id: string;
        username: string;
        displayName: string;
        role: string;
        mustChangePassword: boolean;
      }
    | undefined;
  try {
    admin = await db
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
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("no such table: admin_users")) {
      throw new Error(
        "Tabel admin_users belum ada di database yang dipakai aplikasi. Jalankan db:push dan db:seed pada environment yang sama.",
      );
    }
    throw error;
  }

  if (!admin) return null;
  return { ...admin, mustChangePassword: Boolean(admin.mustChangePassword) };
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

  const row = await db
    .select({ passwordHash: adminUsers.passwordHash })
    .from(adminUsers)
    .where(eq(adminUsers.id, currentAdmin.id))
    .get();

  if (!row || row.passwordHash !== hashAdminPassword(currentPassword)) {
    return { ok: false as const, error: "Password saat ini salah." as const };
  }

  if (currentPassword === newPassword) {
    return {
      ok: false as const,
      error: "Password baru harus berbeda." as const,
    };
  }

  await db
    .update(adminUsers)
    .set({
      passwordHash: hashAdminPassword(newPassword),
      mustChangePassword: false,
      updatedAt: new Date(),
    })
    .where(eq(adminUsers.id, currentAdmin.id))
    .run();

  return { ok: true as const };
}

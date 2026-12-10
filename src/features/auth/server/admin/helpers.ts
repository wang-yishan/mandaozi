import { makeSignature } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions, userProfiles, userProgress, users } from "@/db/schema";
import { auth } from "../config";

export async function ensureUserRows(userId: string, now: Date) {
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

export function isAdminRole(role: string | null | undefined) {
  return role === "admin" || role === "owner";
}

/**
 * Revoke every session belonging to a user.
 * Used to enforce "single active admin session": a new admin login invalidates
 * any session created earlier (other browser/device).
 */
export async function revokeAllSessionsForUser(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId)).run();
}

export async function createBetterAuthSession(
  userId: string,
  options?: { expiresInSeconds?: number },
) {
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
  const maxAge =
    options?.expiresInSeconds ?? cookie.attributes.maxAge ?? 60 * 60 * 24 * 7;
  cookieStore.set(cookie.name, signedToken, {
    ...cookie.attributes,
    sameSite,
    maxAge,
  });
  // Keep the DB expiry in sync with the (possibly shorter) admin TTL so a
  // bearer session token cannot outlive the cookie.
  if (options?.expiresInSeconds) {
    await db
      .update(sessions)
      .set({
        expiresAt: new Date(Date.now() + options.expiresInSeconds * 1000),
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, session.id))
      .run();
  }
  return session;
}

export async function upsertAdminUserFromLegacy(legacy: {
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

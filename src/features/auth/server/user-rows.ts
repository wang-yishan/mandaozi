import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { accounts, userProfiles, userProgress, users } from "@/db/schema";

type EnsureUserRowsOptions = {
  displayName?: string | null;
};

/**
 * Ensure the per-user application rows exist for every Better Auth user,
 * regardless of which auth provider created the account.
 * Optionally seeds displayName from the auth provider (e.g. Google) when the
 * profile row has no display name yet.
 */
export async function ensureUserRows(
  userId: string,
  now = new Date(),
  opts?: EnsureUserRowsOptions,
) {
  const displayName = opts?.displayName?.trim() || null;

  await db
    .insert(userProfiles)
    .values({ userId, displayName, updatedAt: now })
    .onConflictDoNothing();

  await db
    .insert(userProgress)
    .values({ userId, updatedAt: now })
    .onConflictDoNothing();

  // Profile may already exist (e.g. created before name was known). Only fill an
  // empty display name; never overwrite a user-chosen value.
  if (displayName) {
    await db
      .update(userProfiles)
      .set({ displayName, updatedAt: now })
      .where(
        and(eq(userProfiles.userId, userId), isNull(userProfiles.displayName)),
      );
  }
}

/**
 * Sync provider-supplied profile info (name/image/emailVerified) into our auth
 * tables on successful login/signup. Keeps Better Auth's `users` row as the
 * source of truth for identity fields and ensures our app profile rows exist.
 */
export async function syncAuthUserInfo(userId: string) {
  const now = new Date();
  const row = await db
    .select({
      name: users.name,
      image: users.image,
      email: users.email,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, userId))
    .get();

  await ensureUserRows(userId, now, { displayName: row?.name });

  // If the user has a Google account, treat the login as verified.
  // This covers "already has account, signs up/logs in with Google again".
  const googleAccount = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "google")))
    .limit(1);

  if (googleAccount.length > 0 && !row?.emailVerified) {
    await db
      .update(users)
      .set({ emailVerified: true, updatedAt: now })
      .where(eq(users.id, userId));
  }
}

import { db } from "@/db";
import { userProfiles, userProgress } from "@/db/schema";

/**
 * Ensure the per-user application rows exist for every Better Auth user,
 * regardless of which auth provider created the account.
 */
export async function ensureUserRows(userId: string, now = new Date()) {
  await db
    .insert(userProfiles)
    .values({ userId, updatedAt: now })
    .onConflictDoNothing();

  await db
    .insert(userProgress)
    .values({ userId, updatedAt: now })
    .onConflictDoNothing();
}

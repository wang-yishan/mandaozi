"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { userProfiles } from "@/db/schema";
import { auth } from "@/features/auth/server/config";
import { isAppLocale, type AppLocale } from "@/i18n/routing";

export async function setPreferredLocaleAction(locale: string): Promise<void> {
  if (!isAppLocale(locale)) return;
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id;
  if (!userId) return;

  const now = new Date();
  await db
    .insert(userProfiles)
    .values({ userId, preferredLocale: locale, updatedAt: now })
    .onConflictDoUpdate({
      target: userProfiles.userId,
      set: { preferredLocale: locale, updatedAt: now },
    });
}

export async function getPreferredLocaleAction(): Promise<AppLocale | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id;
  if (!userId) return null;

  const row = await db
    .select({ preferredLocale: userProfiles.preferredLocale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .get();

  const value = row?.preferredLocale;
  return value && isAppLocale(value) ? value : null;
}

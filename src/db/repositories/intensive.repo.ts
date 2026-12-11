import { and, asc, count, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { classes, intensiveRegistrations, users } from "@/db/schema";

export type IntensiveWishlistRow = {
  batchNumber: number;
  fullName: string;
};

export type IntensiveRegistrationAdminRow = {
  id: string;
  userId: string | null;
  fullName: string;
  age: number;
  phoneNumber: string;
  phoneNumberNormalized: string;
  referralCodeUsed: string | null;
  referredByUserId: string | null;
  batchNumber: number;
  interestedClass: string | null;
  createdAt: Date;
};

export async function listAllRegistrationsForWishlist(): Promise<
  Array<{
    batchNumber: number;
    fullName: string;
  }>
> {
  const rows = await db
    .select({
      batchNumber: intensiveRegistrations.batchNumber,
      fullName: intensiveRegistrations.fullName,
    })
    .from(intensiveRegistrations)
    .orderBy(
      asc(intensiveRegistrations.batchNumber),
      asc(intensiveRegistrations.createdAt),
      asc(intensiveRegistrations.id),
    )
    .all();
  return rows;
}

export async function countRegistrations(): Promise<number> {
  const [row] = await db
    .select({ c: count() })
    .from(intensiveRegistrations)
    .all();
  return row?.c ?? 0;
}

export async function findUserByReferralCode(referralCode: string) {
  const [row] = await db
    .select({ id: users.id, referralCode: users.referralCode })
    .from(users)
    .where(eq(users.referralCode, referralCode))
    .limit(1)
    .all();
  return row ?? null;
}

export async function hasRegisteredUserWithPhoneNormalized(
  phoneNumberNormalized: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: intensiveRegistrations.id })
    .from(intensiveRegistrations)
    .where(
      and(
        eq(intensiveRegistrations.phoneNumberNormalized, phoneNumberNormalized),
        isNotNull(intensiveRegistrations.userId),
      ),
    )
    .limit(1)
    .all();
  return Boolean(row);
}

export async function insertIntensiveRegistration(params: {
  id: string;
  userId: string | null;
  fullName: string;
  age: number;
  phoneNumber: string;
  phoneNumberNormalized: string;
  referralCodeUsed: string | null;
  referredByUserId: string | null;
  batchNumber: number;
  interestedClass: string | null;
  createdAt: Date;
}) {
  await db
    .insert(intensiveRegistrations)
    .values({
      id: params.id,
      userId: params.userId,
      fullName: params.fullName,
      age: params.age,
      phoneNumber: params.phoneNumber,
      phoneNumberNormalized: params.phoneNumberNormalized,
      referralCodeUsed: params.referralCodeUsed,
      referredByUserId: params.referredByUserId,
      batchNumber: params.batchNumber,
      interestedClass: params.interestedClass,
      createdAt: params.createdAt,
    })
    .run();
}

export async function getUserReferralCode(
  userId: string,
): Promise<string | null> {
  const [row] = await db
    .select({ referralCode: users.referralCode })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
    .all();
  return row?.referralCode ?? null;
}

export async function setUserReferralCode(
  userId: string,
  referralCode: string,
) {
  await db
    .update(users)
    .set({ referralCode, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .run();
}

export async function listIntensiveRegistrationsForAdmin(): Promise<
  IntensiveRegistrationAdminRow[]
> {
  const rows = await db
    .select({
      id: intensiveRegistrations.id,
      userId: intensiveRegistrations.userId,
      fullName: intensiveRegistrations.fullName,
      age: intensiveRegistrations.age,
      phoneNumber: intensiveRegistrations.phoneNumber,
      phoneNumberNormalized: intensiveRegistrations.phoneNumberNormalized,
      referralCodeUsed: intensiveRegistrations.referralCodeUsed,
      referredByUserId: intensiveRegistrations.referredByUserId,
      batchNumber: intensiveRegistrations.batchNumber,
      interestedClass: intensiveRegistrations.interestedClass,
      interestedClassName: classes.name,
      createdAt: intensiveRegistrations.createdAt,
    })
    .from(intensiveRegistrations)
    .leftJoin(classes, eq(intensiveRegistrations.interestedClass, classes.id))
    .orderBy(
      desc(intensiveRegistrations.createdAt),
      desc(intensiveRegistrations.id),
    )
    .all();

  return rows.map((r: (typeof rows)[number]) => ({
    id: r.id,
    userId: r.userId,
    fullName: r.fullName,
    age: r.age,
    phoneNumber: r.phoneNumber,
    phoneNumberNormalized: r.phoneNumberNormalized,
    referralCodeUsed: r.referralCodeUsed,
    referredByUserId: r.referredByUserId,
    batchNumber: r.batchNumber,
    interestedClass: r.interestedClassName ?? r.interestedClass,
    createdAt:
      r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt),
  }));
}

export type IntensiveWishlistEntry = {
  id: string;
  fullName: string;
  age: number;
  batchNumber: number;
  createdAt: Date;
};

/**
 * Flat, newest-first list of intensive registrations for the public wishlist UI.
 * (Separate from `listAllRegistrationsForWishlist`, which groups per batch.)
 */
export async function listIntensiveWishlistEntries(): Promise<
  IntensiveWishlistEntry[]
> {
  const rows = await db
    .select({
      id: intensiveRegistrations.id,
      fullName: intensiveRegistrations.fullName,
      age: intensiveRegistrations.age,
      batchNumber: intensiveRegistrations.batchNumber,
      createdAt: intensiveRegistrations.createdAt,
    })
    .from(intensiveRegistrations)
    .orderBy(
      desc(intensiveRegistrations.createdAt),
      desc(intensiveRegistrations.id),
    )
    .all();

  return rows.map((r: IntensiveWishlistEntry) => ({
    id: r.id,
    fullName: r.fullName,
    age: r.age,
    batchNumber: r.batchNumber,
    createdAt:
      r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt),
  }));
}

export type IntensiveRegistrationDetail = {
  id: string;
  fullName: string;
  batchNumber: number;
  interestedClass: string;
  createdAt: Date;
};

export async function getIntensiveRegistrationById(
  id: string,
): Promise<IntensiveRegistrationDetail | null> {
  const row = await db
    .select({
      id: intensiveRegistrations.id,
      fullName: intensiveRegistrations.fullName,
      batchNumber: intensiveRegistrations.batchNumber,
      interestedClass: intensiveRegistrations.interestedClass,
      interestedClassName: classes.name,
      createdAt: intensiveRegistrations.createdAt,
    })
    .from(intensiveRegistrations)
    .leftJoin(classes, eq(intensiveRegistrations.interestedClass, classes.id))
    .where(eq(intensiveRegistrations.id, id))
    .get();

  if (!row) return null;
  return {
    id: row.id,
    fullName: row.fullName,
    batchNumber: row.batchNumber,
    interestedClass: row.interestedClassName ?? row.interestedClass ?? "-",
    createdAt:
      row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt),
  };
}

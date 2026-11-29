import { and, asc, count, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { intensiveRegistrations, users } from "@/db/schema";

export type IntensiveWishlistRow = {
  batchNumber: number;
  fullName: string;
};

export function listAllRegistrationsForWishlist(): Array<{
  batchNumber: number;
  fullName: string;
}> {
  const rows = db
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

export function countRegistrations(): number {
  const [row] = db
    .select({ c: count() })
    .from(intensiveRegistrations)
    .all();
  return row?.c ?? 0;
}

export function findUserByReferralCode(referralCode: string) {
  const [row] = db
    .select({ id: users.id, referralCode: users.referralCode })
    .from(users)
    .where(eq(users.referralCode, referralCode))
    .limit(1)
    .all();
  return row ?? null;
}

export function hasRegisteredUserWithPhoneNormalized(
  phoneNumberNormalized: string,
): boolean {
  const [row] = db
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

export function insertIntensiveRegistration(params: {
  id: string;
  userId: string | null;
  fullName: string;
  age: number;
  phoneNumber: string;
  phoneNumberNormalized: string;
  referralCodeUsed: string | null;
  referredByUserId: string | null;
  batchNumber: number;
  createdAt: Date;
}) {
  db.insert(intensiveRegistrations)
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
      createdAt: params.createdAt,
    })
    .run();
}

export function getUserReferralCode(userId: string): string | null {
  const [row] = db
    .select({ referralCode: users.referralCode })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
    .all();
  return row?.referralCode ?? null;
}

export function setUserReferralCode(userId: string, referralCode: string) {
  db.update(users)
    .set({ referralCode, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .run();
}

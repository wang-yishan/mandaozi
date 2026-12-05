"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { listUpcomingClassesForRegistration } from "@/db/repositories/classes.repo";
import {
  countRegistrations,
  findUserByReferralCode,
  getUserReferralCode,
  hasRegisteredUserWithPhoneNormalized,
  insertIntensiveRegistration,
  listAllRegistrationsForWishlist,
  listIntensiveWishlistEntries,
  setUserReferralCode,
} from "@/db/repositories/intensive.repo";
import {
  intensiveRegistrationSchema,
  normalizePhoneNumber,
} from "@/features/intensive/schemas";
import { auth } from "@/features/auth/server/config";

function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export type WishlistBatch = {
  batchNumber: number;
  names: string[];
};

export async function listIntensiveWishlistAction(): Promise<WishlistBatch[]> {
  const rows = await listAllRegistrationsForWishlist();
  const map = new Map<number, string[]>();
  for (const r of rows) {
    const arr = map.get(r.batchNumber) ?? [];
    arr.push(r.fullName);
    map.set(r.batchNumber, arr);
  }
  const batches: WishlistBatch[] = [];
  const keys = Array.from(map.keys()).sort((a, b) => a - b);
  for (const k of keys) {
    batches.push({ batchNumber: k, names: map.get(k) ?? [] });
  }
  return batches;
}

export type IntensiveWishlistEntryView = {
  id: string;
  fullName: string;
  age: number;
  batchNumber: number;
};

export async function listIntensiveWishlistEntriesAction(): Promise<
  IntensiveWishlistEntryView[]
> {
  const rows = await listIntensiveWishlistEntries();
  return rows.map((r) => ({
    id: r.id,
    fullName: r.fullName,
    age: r.age,
    batchNumber: r.batchNumber,
  }));
}

export async function validateReferralCodeAction(code: string): Promise<{
  valid: boolean;
}> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false };
  const user = await findUserByReferralCode(normalized);
  return { valid: Boolean(user) };
}

export async function getMyReferralCodeAction(): Promise<{
  referralCode: string;
}> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  const userId = session.user.id;
  const existing = await getUserReferralCode(userId);
  if (existing) {
    return { referralCode: existing };
  }
  // generate unique
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = generateReferralCode();
    const taken = await findUserByReferralCode(code);
    if (!taken) {
      await setUserReferralCode(userId, code);
      return { referralCode: code };
    }
  }
  throw new Error("Gagal membuat kode referral. Coba lagi.");
}

export async function registerIntensiveAction(input: unknown): Promise<
  | { ok: true; registrationId: string; batchNumber: number }
  | {
      ok: false;
      error: string;
      field?:
        | "fullName"
        | "age"
        | "phoneNumber"
        | "interestedClass"
        | "referralCode";
    }
> {
  const parsed = intensiveRegistrationSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const field = first?.path?.[0] as
      | "fullName"
      | "age"
      | "phoneNumber"
      | "interestedClass"
      | "referralCode"
      | undefined;
    return {
      ok: false,
      error: first?.message ?? "Input tidak valid.",
      field,
    };
  }

  const data = parsed.data;
  const phoneNormalized = normalizePhoneNumber(data.phoneNumber);

  const upcomingClasses = await listUpcomingClassesForRegistration();
  const selectedClass = upcomingClasses.find(
    (c) => c.id === data.interestedClass,
  );
  if (!selectedClass) {
    return {
      ok: false,
      error: "Kelas yang dipilih tidak tersedia. Silakan pilih kelas upcoming.",
      field: "interestedClass",
    };
  }

  // referral check
  let referredByUserId: string | null = null;
  if (data.referralCode) {
    const refUser = await findUserByReferralCode(data.referralCode);
    if (!refUser) {
      return {
        ok: false,
        error: "Kode referral tidak valid.",
        field: "referralCode",
      };
    }
    referredByUserId = refUser.id;
  }

  // session
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id ?? null;

  // duplicate phone policy: allow duplicates only for non-user (userId null).
  // if userId is not null, block if same phoneNumberNormalized exists for any registered-user (user_id not null)
  if (userId) {
    const dup = await hasRegisteredUserWithPhoneNormalized(phoneNormalized);
    if (dup) {
      return {
        ok: false,
        error: "No HP ini sudah terdaftar untuk akun.",
        field: "phoneNumber",
      };
    }
  }

  const total = await countRegistrations();
  const batchNumber = Math.floor(total / 10) + 1;
  const id = randomUUID();
  const now = new Date();

  await insertIntensiveRegistration({
    id,
    userId,
    fullName: data.fullName.trim(),
    age: data.age,
    phoneNumber: data.phoneNumber.trim(),
    phoneNumberNormalized: phoneNormalized,
    referralCodeUsed: data.referralCode ?? null,
    referredByUserId,
    batchNumber,
    interestedClass: data.interestedClass,
    createdAt: now,
  });

  revalidatePath("/kelas-intensive");
  return { ok: true, registrationId: id, batchNumber };
}

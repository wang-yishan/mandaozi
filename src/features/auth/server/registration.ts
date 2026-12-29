"use server";

import { and, eq, isNotNull } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { accounts, users } from "@/db/schema";
import { isAuthSystemActive } from "./auth-system";
import { auth } from "./config";
import { ensureUserRows } from "./user-rows";

export async function hasCredentialPassword(userId: string) {
  const row = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(
      and(
        eq(accounts.userId, userId),
        eq(accounts.providerId, "credential"),
        isNotNull(accounts.password),
      ),
    )
    .limit(1);
  return row.length > 0;
}

export async function hasGoogleAccount(userId: string) {
  const row = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "google")))
    .limit(1);
  return row.length > 0;
}

export async function getAuthRegistrationState() {
  if (!isAuthSystemActive()) {
    return {
      authenticated: false as const,
      registrationComplete: false as const,
      user: null,
    };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return {
      authenticated: false as const,
      registrationComplete: false as const,
      user: null,
    };
  }

  // Phone-only users still need to set a password; Google users are complete.
  const registrationComplete =
    (await hasCredentialPassword(session.user.id)) ||
    (await hasGoogleAccount(session.user.id));
  const user = session.user as typeof session.user & {
    phoneNumber?: string | null;
    phoneNumberVerified?: boolean | null;
  };
  return {
    authenticated: true as const,
    registrationComplete,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phoneNumber: user.phoneNumber ?? null,
      phoneNumberVerified: user.phoneNumberVerified ?? false,
    },
  };
}

export async function completePhoneSignupAction(input: {
  newPassword: string;
  name: string;
}) {
  if (!isAuthSystemActive()) {
    return { ok: false as const, error: "AUTH_DISABLED" as const };
  }

  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    return { ok: false as const, error: "UNAUTHORIZED" as const };
  }

  const password = input.newPassword;
  if (password.length < 8 || password.length > 128) {
    return { ok: false as const, error: "INVALID_PASSWORD" as const };
  }

  const name = input.name?.trim();
  if (!name || name.length < 2 || name.length > 80) {
    return { ok: false as const, error: "INVALID_NAME" as const };
  }

  const now = new Date();
  const alreadyHasPassword = await hasCredentialPassword(session.user.id);

  if (alreadyHasPassword) {
    await db
      .update(users)
      .set({ name, updatedAt: now })
      .where(eq(users.id, session.user.id));
    await ensureUserRows(session.user.id, now);
    return { ok: false as const, error: "PASSWORD_ALREADY_SET" as const };
  }

  try {
    await auth.api.setPassword({
      body: { newPassword: password },
      headers: requestHeaders,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "SET_PASSWORD_FAILED";
    if (message.includes("PASSWORD_ALREADY_SET")) {
      await ensureUserRows(session.user.id, now);
      return { ok: false as const, error: "PASSWORD_ALREADY_SET" as const };
    }
    return { ok: false as const, error: "SET_PASSWORD_FAILED" as const };
  }

  await db
    .update(users)
    .set({ name, updatedAt: now })
    .where(eq(users.id, session.user.id));

  await ensureUserRows(session.user.id, now);

  return { ok: true as const, alreadyRegistered: false as const };
}

export async function ensureCurrentUserRowsAction() {
  if (!isAuthSystemActive()) {
    return { ok: false as const, error: "AUTH_DISABLED" as const };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false as const, error: "UNAUTHORIZED" as const };
  await ensureUserRows(session.user.id, new Date());
  return { ok: true as const };
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function requestEmailSignupOtpAction(input: { email: string }) {
  if (!isAuthSystemActive()) {
    return { ok: false as const, error: "AUTH_DISABLED" as const };
  }

  const email = normalizeEmail(input.email);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "INVALID_EMAIL" as const };
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .get();
  if (existing) {
    return { ok: false as const, error: "EMAIL_ALREADY_REGISTERED" as const };
  }

  try {
    await auth.api.sendVerificationOTP({
      body: { email, type: "sign-in" },
      headers: await headers(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    console.error("[auth] failed to send email signup OTP", message);
    return { ok: false as const, error: "SEND_OTP_FAILED" as const };
  }

  return { ok: true as const };
}

export async function verifyEmailSignupOtpAction(input: {
  email: string;
  code: string;
}) {
  if (!isAuthSystemActive()) {
    return { ok: false as const, error: "AUTH_DISABLED" as const };
  }

  const email = normalizeEmail(input.email);
  const code = input.code.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "INVALID_EMAIL" as const };
  }
  if (!/^\d{6}$/.test(code)) {
    return { ok: false as const, error: "INVALID_OTP" as const };
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .get();
  if (existing) {
    return { ok: false as const, error: "EMAIL_ALREADY_REGISTERED" as const };
  }

  try {
    await auth.api.signInEmailOTP({
      body: { email, otp: code },
      headers: await headers(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message.toUpperCase() : "";
    if (message.includes("TOO_MANY_ATTEMPTS")) {
      return { ok: false as const, error: "OTP_TOO_MANY_ATTEMPTS" as const };
    }
    if (message.includes("EXPIRED")) {
      return { ok: false as const, error: "OTP_EXPIRED" as const };
    }
    if (message.includes("INVALID_OTP") || message.includes("INVALID OTP")) {
      console.warn("[auth] email signup OTP rejected as invalid", {
        email,
        reason: error instanceof Error ? error.message : "unknown",
      });
      return { ok: false as const, error: "OTP_INVALID" as const };
    }
    console.error("[auth] email signup OTP verification failed", {
      email,
      reason: error instanceof Error ? error.message : "unknown",
    });
    return { ok: false as const, error: "OTP_VERIFY_FAILED" as const };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { ok: false as const, error: "UNAUTHORIZED" as const };
  }

  await ensureUserRows(session.user.id, new Date());
  return { ok: true as const };
}

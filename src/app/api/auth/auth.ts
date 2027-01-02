import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { bearer, emailOTP, jwt, phoneNumber } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  AUTH_OTP_ALLOWED_ATTEMPTS,
  AUTH_OTP_LENGTH,
  AUTH_OTP_TTL_MINUTES,
  AUTH_OTP_TTL_SECONDS,
} from "@/features/auth/server/otp/config";
import { sendEmailOtp } from "@/features/auth/server/otp/email-otp";
import { sendAuthOtp } from "@/features/auth/server/otp/whatsapp-otp";
import { syncAuthUserInfo } from "@/features/auth/server/user-rows";

function normalizePhoneNumber(phoneNumber: string) {
  return phoneNumber.replace(/[\s()-]/g, "");
}

function tempEmailFromPhone(phoneNumber: string) {
  const digits = normalizePhoneNumber(phoneNumber).replace(/[^\d+]/g, "");
  return `wa-${digits}@phone.mandaozi.local`;
}

function getAuthBaseURL() {
  const url = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  return url?.replace(/\/$/, "");
}

const authBaseURL = getAuthBaseURL();

export const auth = betterAuth({
  appName: "Mandaozi",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: authBaseURL,
  trustedOrigins: [
    authBaseURL,
    "https://mandaozi.com",
    "https://www.mandaozi.com",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:19006",
    "http://127.0.0.1:19006",
    "http://10.0.2.2:3000",
    "mandaozi://",
  ].filter((origin): origin is string => Boolean(origin)),
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
    usePlural: true,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // New account (including Google signup): create app rows and seed
          // display name from the provider profile.
          try {
            await syncAuthUserInfo(user.id);
          } catch (error) {
            console.error("[auth] failed to sync user info on create", error);
          }
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          // Successful login (any provider, including Google): keep app profile
          // rows in sync with the latest auth user info.
          try {
            await syncAuthUserInfo(session.userId);
          } catch (error) {
            console.error("[auth] failed to sync user info on login", error);
          }
        },
      },
    },
  },
  plugins: [
    bearer(),
    jwt(),
    phoneNumber({
      requireVerification: true,
      otpLength: AUTH_OTP_LENGTH,
      expiresIn: AUTH_OTP_TTL_SECONDS,
      allowedAttempts: AUTH_OTP_ALLOWED_ATTEMPTS,
      phoneNumberValidator: (phoneNumber) =>
        /^\+[1-9]\d{7,14}$/.test(normalizePhoneNumber(phoneNumber)),
      sendOTP: async ({ phoneNumber, code }) => {
        await sendAuthOtp({
          phoneNumber: normalizePhoneNumber(phoneNumber),
          code,
        });
      },
      signUpOnVerification: {
        getTempEmail: (phoneNumber) => tempEmailFromPhone(phoneNumber),
        getTempName: (phoneNumber) => normalizePhoneNumber(phoneNumber),
      },
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        const from =
          process.env.EMAIL_FROM ?? "Mandaozi <no-reply@mandaozi.com>";
        if (!process.env.EMAIL_FROM) {
          console.warn(
            "[auth] EMAIL_FROM is not set; falling back to Mandaozi <no-reply@mandaozi.com>.",
          );
        }
        await sendEmailOtp(
          { email, code: otp, expiresInMinutes: AUTH_OTP_TTL_MINUTES },
          { from, appName: "Mandaozi" },
        );
      },
      otpLength: AUTH_OTP_LENGTH,
      expiresIn: AUTH_OTP_TTL_SECONDS,
      allowedAttempts: AUTH_OTP_ALLOWED_ATTEMPTS,
      storeOTP: "hashed",
      disableSignUp: false,
      resendStrategy: "rotate",
    }),
    // Cookie integration must run last so Set-Cookie headers are forwarded.
    nextCookies(),
  ],
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;

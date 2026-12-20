import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { bearer, jwt, phoneNumber } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendAuthOtp } from "@/features/auth/server/otp/whatsapp-otp";
import { ensureUserRows } from "@/features/auth/server/user-rows";

function normalizePhoneNumber(phoneNumber: string) {
  return phoneNumber.replace(/[\s()-]/g, "");
}

function tempEmailFromPhone(phoneNumber: string) {
  const digits = normalizePhoneNumber(phoneNumber).replace(/[^\d+]/g, "");
  return `wa-${digits}@phone.mandaozi.local`;
}

export const auth = betterAuth({
  appName: "Mandaozi",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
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
          await ensureUserRows(user.id);
        },
      },
    },
  },
  plugins: [
    bearer(),
    jwt(),
    phoneNumber({
      requireVerification: true,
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

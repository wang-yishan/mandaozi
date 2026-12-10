import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { bearer, jwt, phoneNumber } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendAuthOtp } from "@/features/auth/server/otp/whatsapp-otp";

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
  plugins: [
    nextCookies(),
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
  ],
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;

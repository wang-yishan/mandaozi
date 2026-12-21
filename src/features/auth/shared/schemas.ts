import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .min(8, "Nomor HP wajib diisi")
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine(
    (value) => /^\+[1-9]\d{7,14}$/.test(value),
    "Gunakan format internasional, contoh: +6281234567890",
  );

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email wajib diisi")
  .email("Format email tidak valid")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(128, "Password maksimal 128 karakter");

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Nama minimal 2 karakter")
  .max(80, "Nama maksimal 80 karakter");

export const loginSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("phone"),
    phoneNumber: phoneSchema,
    email: z.string().optional().default(""),
    password: passwordSchema,
    rememberMe: z.boolean(),
  }),
  z.object({
    method: z.literal("email"),
    email: emailSchema,
    phoneNumber: z.string().optional().default(""),
    password: passwordSchema,
    rememberMe: z.boolean(),
  }),
]);

export const signupPhoneSchema = z.object({
  phoneNumber: phoneSchema,
});

export const signupEmailSchema = z.object({
  email: emailSchema,
});

export const signupCompleteSchema = z
  .object({
    name: nameSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export const otpSchema = z.object({
  phoneNumber: phoneSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus 6 digit"),
});

export const emailOtpSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus 6 digit"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupPhoneInput = z.infer<typeof signupPhoneSchema>;
export type SignupEmailInput = z.infer<typeof signupEmailSchema>;
export type SignupCompleteInput = z.infer<typeof signupCompleteSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type EmailOtpInput = z.infer<typeof emailOtpSchema>;

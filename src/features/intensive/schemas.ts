import { z } from "zod";

export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  // remove spaces, dashes, parentheses, dots but keep +
  const cleaned = trimmed.replace(/[\s().-]/g, "");
  return cleaned;
}

export function isValidPhoneBasic(raw: string): boolean {
  const cleaned = normalizePhoneNumber(raw);
  // must not contain letters
  if (/[A-Za-z]/.test(cleaned)) return false;
  // allow + at start only
  const withoutPlus = cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  if (!/^\d+$/.test(withoutPlus)) return false;
  if (withoutPlus.length < 8 || withoutPlus.length > 15) return false;
  return true;
}

export function normalizeReferralCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export const intensiveRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(120, "Nama terlalu panjang."),
  age: z.coerce
    .number({ message: "Usia harus berupa angka." })
    .int("Usia harus berupa bilangan bulat.")
    .min(6, "Usia minimal 6 tahun.")
    .max(70, "Usia maksimal 70 tahun."),
  phoneNumber: z
    .string()
    .trim()
    .min(1, "No HP wajib diisi.")
    .refine((v) => isValidPhoneBasic(v), "Format no HP tidak valid."),
  interestedClass: z.string().trim().min(1, "Pilih kelas yang diminati."),
  referralCode: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v && v.length > 0 ? normalizeReferralCode(v) : undefined,
    ),
});

export type IntensiveRegistrationInput = z.infer<
  typeof intensiveRegistrationSchema
>;

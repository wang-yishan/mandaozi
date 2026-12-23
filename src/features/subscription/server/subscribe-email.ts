import { eq } from "drizzle-orm";
import { db } from "@/db";
import { emailSubscriptions } from "@/db/schema";
import { getResendSender } from "@/lib/resend";
import type { EmailSendSuccess } from "@/lib/resend";
import { WelcomeEmailTemplate } from "./welcome-email-template";

export type SubscribeEmailInput = {
  email: string;
  locale?: string | null;
  source?: string | null;
};

/** Detail error saat pengiriman email gagal. */
export type EmailSendError = {
  message: string;
  code?: string;
  retryable: boolean;
};

export type SubscribeEmailResult =
  | {
      ok: true;
      alreadySubscribed: boolean;
      emailSent: true;
      /** Data hasil pengiriman dari Resend (hanya ada jika email benar-benar dikirim). */
      data?: EmailSendSuccess;
    }
  | {
      ok: true;
      alreadySubscribed: boolean;
      emailSent: false;
      emailError: EmailSendError;
    }
  | { ok: false; error: "invalid_email" | "db_error" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidSubscriptionEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

/** Resend HTTP error yang dikenali dari SDK. */
function classifyResendError(error: unknown): EmailSendError {
  const message =
    error instanceof Error ? error.message : "Unknown email error";
  const code =
    error instanceof Error && "code" in error
      ? String((error as { code?: unknown }).code)
      : undefined;

  // Resend mengembalikan status code di properti status code atau message.
  const retryable =
    code === "429" ||
    /5\d{2}/.test(code ?? "") ||
    message.includes("429") ||
    message.includes("500") ||
    message.includes("502") ||
    message.includes("503") ||
    message.includes("504");

  return { message, code, retryable };
}

/**
 * Jalankan fungsi async dengan retry otomatis.
 * Mengembalikan hasil sukses di percobaan pertama yang berhasil,
 * atau error terakhir jika semua percobaan gagal.
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  options: { maxAttempts: number; baseDelayMs: number },
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= options.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const classified = classifyResendError(error);
      // Jika error tidak bisa di-coba lagi, hentikan segera.
      if (!classified.retryable) {
        throw error;
      }
      // Jika percobaan terakhir, lempar error agar ditangkap di luar.
      if (attempt === options.maxAttempts) {
        throw error;
      }
      // Exponential backoff: 1s, 2s, 4s, ...
      const delayMs = options.baseDelayMs * 2 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

export async function subscribeEmail(
  input: SubscribeEmailInput,
): Promise<SubscribeEmailResult> {
  const email = normalizeEmail(input.email);
  if (!isValidSubscriptionEmail(email)) {
    return { ok: false, error: "invalid_email" };
  }

  const now = new Date();
  const id = crypto.randomUUID();

  let created = false;
  try {
    const inserted = await db
      .insert(emailSubscriptions)
      .values({
        id,
        email,
        locale: input.locale ?? null,
        source: input.source ?? "landing",
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: emailSubscriptions.email })
      .returning({ id: emailSubscriptions.id });

    created = Array.isArray(inserted) && inserted.length > 0;

    // Jika sudah ada, segar updatedAt/locale/source.
    if (!created) {
      await db
        .update(emailSubscriptions)
        .set({
          locale: input.locale ?? null,
          source: input.source ?? "landing",
          updatedAt: now,
        })
        .where(eq(emailSubscriptions.email, email));
    }
  } catch (error) {
    console.error("[subscribe] failed to save subscription", error);
    return { ok: false, error: "db_error" };
  }

  // Email selalu dikirim, baik untuk subscription baru maupun yang sudah terdaftar.
  const from = process.env.EMAIL_FROM || "Mandaozi <no-reply@mandaozi.com>";

  try {
    const sender = getResendSender();
    const result = await withRetry(
      () =>
        sender.send(
          {
            from,
            to: [email],
            subject: "Terima kasih sudah subscribe ke Mandaozi",
            html: WelcomeEmailTemplate({
              email,
              appName: "Mandaozi",
              siteUrl:
                process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
                process.env.BETTER_AUTH_URL?.replace(/\/$/, "") ||
                "https://mandaozi.com",
            }),
          },
          { idempotencyKey: `subscription-welcome/${email}/${id}` },
        ),
      { maxAttempts: 3, baseDelayMs: 1000 },
    );

    if (result.error) {
      const classified = classifyResendError(result.error);
      console.error("[subscribe] welcome email failed after retries", {
        email,
        error: classified,
      });
      return {
        ok: true,
        alreadySubscribed: !created,
        emailSent: false,
        emailError: classified,
      };
    }

    return {
      ok: true,
      alreadySubscribed: !created,
      emailSent: true,
      data: result.data,
    };
  } catch (error) {
    const classified = classifyResendError(error);
    console.error("[subscribe] welcome email threw after retries", {
      email,
      error: classified,
    });
    return {
      ok: true,
      alreadySubscribed: !created,
      emailSent: false,
      emailError: classified,
    };
  }
}

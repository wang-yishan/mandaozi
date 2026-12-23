import { eq } from "drizzle-orm";
import { db } from "@/db";
import { emailSubscriptions } from "@/db/schema";
import { getEmailSender } from "@/lib/email";
import { SubscriptionWelcomeTemplate } from "./subscription-welcome-template";

export type SubscribeEmailInput = {
  email: string;
  locale?: string | null;
  source?: string | null;
};

export type SubscribeEmailResult =
  | { ok: true; alreadySubscribed: boolean; emailSent: boolean }
  | { ok: false; error: "invalid_email" | "email_send_failed" | "db_error" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidSubscriptionEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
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

    // If it existed, still refresh updatedAt/locale/source lightly.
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

  // Send welcome email immediately for new subscriptions.
  if (!created) {
    return { ok: true, alreadySubscribed: true, emailSent: false };
  }

  const from = process.env.EMAIL_FROM || "Mandaozi <no-reply@mandaozi.com>";

  try {
    const sender = getEmailSender();
    const result = await sender.send(
      {
        from,
        to: [email],
        subject: "Terima kasih sudah subscribe ke Mandaozi",
        react: SubscriptionWelcomeTemplate({
          email,
          appName: "Mandaozi",
          siteUrl:
            process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
            process.env.BETTER_AUTH_URL?.replace(/\/$/, "") ||
            "https://mandaozi.com",
        }),
      },
      { idempotencyKey: `subscription-welcome/${email}` },
    );

    if (result.error) {
      console.error("[subscribe] welcome email failed", result.error);
      // Subscription is already saved; report partial success.
      return { ok: true, alreadySubscribed: false, emailSent: false };
    }

    return { ok: true, alreadySubscribed: false, emailSent: true };
  } catch (error) {
    console.error("[subscribe] welcome email threw", error);
    // Subscription is already saved; report partial success.
    return { ok: true, alreadySubscribed: false, emailSent: false };
  }
}

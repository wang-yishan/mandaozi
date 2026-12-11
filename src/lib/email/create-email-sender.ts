import { ConsoleEmailSender } from "./console-email-sender";
import type { EmailSender } from "./email-sender";
import { ResendEmailSender } from "./resend-email-sender";

export type EmailProvider = "resend" | "console";

export type CreateEmailSenderConfig = {
  provider?: EmailProvider;
  resendApiKey?: string;
};

function resolveEmailProvider(config: CreateEmailSenderConfig): EmailProvider {
  if (config.provider) return config.provider;

  const explicit = process.env.EMAIL_PROVIDER?.toLowerCase().trim();
  if (explicit === "resend" || explicit === "console") return explicit;

  if (process.env.RESEND_API_KEY) return "resend";

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "EMAIL_PROVIDER is not configured for production. Set EMAIL_PROVIDER=resend and RESEND_API_KEY.",
    );
  }

  return "console";
}

/**
 * Composition root for the email module.
 *
 * Selects a concrete EmailSender based on explicit config or environment.
 * This keeps provider selection out of business logic (Dependency Inversion).
 */
export function createEmailSender(
  config: CreateEmailSenderConfig = {},
): EmailSender {
  const provider = resolveEmailProvider(config);

  if (provider === "resend") {
    const apiKey = config.resendApiKey ?? process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("Email provider 'resend' requires RESEND_API_KEY.");
    }

    return new ResendEmailSender({ apiKey });
  }

  return new ConsoleEmailSender();
}

let cachedEmailSender: EmailSender | null = null;

/**
 * Returns a shared default sender for the current process.
 *
 * Prefer `createEmailSender()` when you need explicit config or isolated
 * instances (e.g. tests).
 */
export function getEmailSender(): EmailSender {
  if (!cachedEmailSender) {
    cachedEmailSender = createEmailSender();
  }

  return cachedEmailSender;
}

/** Test/support hook to reset the cached default sender. */
export function resetEmailSenderForTests(): void {
  cachedEmailSender = null;
}

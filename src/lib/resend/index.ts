import { Resend } from "resend";
import type { ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

/** A single recipient or a list of recipients (max 50 total per Resend). */
export type EmailRecipient = string | string[];

export type EmailTag = {
  name: string;
  value: string;
};

export type EmailAttachment = {
  filename: string;
  content: string | Buffer;
  contentType?: string;
  path?: string;
  contentId?: string;
};

export type EmailTemplate = {
  id: string;
  variables?: Record<string, string | number | boolean>;
};

/**
 * Domain-level email message contract.
 *
 * Keep this independent from the Resend SDK so callers depend on the
 * application's email contract, not a specific provider.
 *
 * Rules (enforced by Resend and by convention):
 * - `from`, `to`, and `subject` are required.
 * - Provide at least one content field: `html`, `text`, `react`, or `template`.
 * - Do not combine `template` with `html`, `text`, or `react`.
 */
export type EmailMessage = {
  from: string;
  to: EmailRecipient;
  subject: string;
  html?: string;
  text?: string;
  react?: ReactNode;
  cc?: EmailRecipient;
  bcc?: EmailRecipient;
  replyTo?: EmailRecipient;
  scheduledAt?: string;
  headers?: Record<string, string>;
  tags?: EmailTag[];
  attachments?: EmailAttachment[];
  template?: EmailTemplate;
};

export type EmailSendOptions = {
  /** Unique key to prevent duplicate sends when retrying. Expires after 24h. */
  idempotencyKey?: string;
};

export type EmailSendSuccess = {
  id: string;
};

export type EmailSendFailure = {
  message: string;
  name: string;
};

export type EmailSendResult =
  | { data: EmailSendSuccess; error: null }
  | { data: null; error: EmailSendFailure };

/* ------------------------------------------------------------------ */
/* ResendSender                                                       */
/* ------------------------------------------------------------------ */

export type ResendSenderConfig = {
  apiKey: string;
};

/**
 * Resend-backed email sender (Single Responsibility: adapt domain messages to
 * the Resend SDK).
 */
export class ResendSender {
  private readonly resend: Resend;

  constructor(config: ResendSenderConfig) {
    const apiKey = config.apiKey.trim();
    if (!apiKey) {
      throw new Error("ResendSender requires a non-empty apiKey.");
    }

    this.resend = new Resend(apiKey);
  }

  async send(
    message: EmailMessage,
    options?: EmailSendOptions,
  ): Promise<EmailSendResult> {
    const requestOptions = options?.idempotencyKey
      ? { idempotencyKey: options.idempotencyKey }
      : undefined;

    const { data, error } = await this.resend.emails.send(
      // Adapter boundary: the domain EmailMessage mirrors Resend's payload shape.
      message as Parameters<Resend["emails"]["send"]>[0],
      requestOptions,
    );

    if (error) {
      return {
        data: null,
        error: { message: error.message, name: error.name },
      };
    }

    if (!data) {
      return {
        data: null,
        error: {
          message: "Resend returned no data and no error.",
          name: "missing_response_data",
        },
      };
    }

    return { data: { id: data.id }, error: null };
  }
}

/* ------------------------------------------------------------------ */
/* Factory + Singleton                                                */
/* ------------------------------------------------------------------ */

let cachedResendSender: ResendSender | null = null;

/**
 * Creates a new ResendSender instance.
 *
 * Prefer `getResendSender()` for the shared default instance. Use this
 * factory when you need isolated instances (e.g. tests with a custom API key).
 */
export function createResendSender(config: ResendSenderConfig): ResendSender {
  return new ResendSender(config);
}

/**
 * Returns a shared default ResendSender for the current process.
 *
 * API key is read from `RESEND_API_KEY` environment variable.
 */
export function getResendSender(): ResendSender {
  if (!cachedResendSender) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error(
        "RESEND_API_KEY is not configured. Set it in .env or use createResendSender().",
      );
    }
    cachedResendSender = new ResendSender({ apiKey });
  }

  return cachedResendSender;
}

/** Test/support hook to reset the cached default sender. */
export function resetResendSenderForTests(): void {
  cachedResendSender = null;
}

/* ------------------------------------------------------------------ */
/* Convenience                                                        */
/* ------------------------------------------------------------------ */

/**
 * One-shot helper to send an email via the default ResendSender.
 *
 * Useful for simple call sites that don't need the sender instance directly.
 */
export async function sendResendEmail(
  message: EmailMessage,
  options?: EmailSendOptions,
): Promise<EmailSendResult> {
  const sender = getResendSender();
  return sender.send(message, options);
}

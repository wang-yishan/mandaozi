import type { ReactNode } from "react";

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

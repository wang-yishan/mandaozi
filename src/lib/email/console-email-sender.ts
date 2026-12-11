import type { EmailSender } from "./email-sender";
import type { EmailMessage, EmailSendOptions, EmailSendResult } from "./types";

function maskRecipient(value: string): string {
  const [localPart, domain] = value.split("@");
  if (!localPart || !domain) return value;
  if (localPart.length <= 2) return `**@${domain}`;
  return `${localPart.slice(0, 2)}***@${domain}`;
}

function maskRecipients(recipient: EmailMessage["to"]): string | string[] {
  return Array.isArray(recipient)
    ? recipient.map(maskRecipient)
    : maskRecipient(recipient);
}

/**
 * Development/test sender that logs the email instead of delivering it.
 *
 * Useful as a safe default outside production and as a test double.
 */
export class ConsoleEmailSender implements EmailSender {
  async send(
    message: EmailMessage,
    options?: EmailSendOptions,
  ): Promise<EmailSendResult> {
    const id = `console-${crypto.randomUUID()}`;

    console.info("[email][console] send", {
      id,
      from: message.from,
      to: maskRecipients(message.to),
      subject: message.subject,
      hasHtml: Boolean(message.html),
      hasText: Boolean(message.text),
      hasReact: Boolean(message.react),
      hasTemplate: Boolean(message.template),
      idempotencyKey: options?.idempotencyKey,
    });

    return { data: { id }, error: null };
  }
}

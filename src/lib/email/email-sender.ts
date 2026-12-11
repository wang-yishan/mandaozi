import type { EmailMessage, EmailSendOptions, EmailSendResult } from "./types";

/**
 * Abstraction for sending emails (Dependency Inversion).
 *
 * High-level features depend on this interface, not on a concrete provider.
 * Implementations can be swapped (Resend, console, test double) without
 * changing callers.
 */
export interface EmailSender {
  send(
    message: EmailMessage,
    options?: EmailSendOptions,
  ): Promise<EmailSendResult>;
}

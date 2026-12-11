import { Resend } from "resend";

import type { EmailSender } from "./email-sender";
import type { EmailMessage, EmailSendOptions, EmailSendResult } from "./types";

export type ResendEmailSenderConfig = {
  apiKey: string;
};

/**
 * Resend-backed email sender (Single Responsibility: adapt domain messages to
 * the Resend SDK).
 */
export class ResendEmailSender implements EmailSender {
  private readonly resend: Resend;

  constructor(config: ResendEmailSenderConfig) {
    const apiKey = config.apiKey.trim();
    if (!apiKey) {
      throw new Error("ResendEmailSender requires a non-empty apiKey.");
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

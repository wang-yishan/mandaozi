import type { ResendSender } from "@/lib/resend";
import { type EmailSendResult, getResendSender } from "@/lib/resend";

import { buildOtpEmail } from "./email-otp-template";

export type SendEmailOtpInput = {
  email: string;
  code: string;
  recipientName?: string;
  expiresInMinutes?: number;
};

export type SendEmailOtpConfig = {
  /** Verified sender, e.g. "Mandaozi <no-reply@your-domain.com>". */
  from: string;
  appName?: string;
  subject?: string;
};

export type SendEmailOtpDeps = {
  /** Inject for tests or custom wiring; defaults to the configured app sender. */
  emailSender?: ResendSender;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Sends an OTP email through the application's ResendSender abstraction.
 *
 * Throws when the provider fails so callers (e.g. better-auth OTP plugin)
 * don't treat an undelivered code as successfully sent.
 */
export async function sendEmailOtp(
  input: SendEmailOtpInput,
  config: SendEmailOtpConfig,
  deps: SendEmailOtpDeps = {},
): Promise<EmailSendResult> {
  const emailSender = deps.emailSender ?? getResendSender();
  const appName = config.appName ?? "Mandaozi";
  const email = normalizeEmail(input.email);
  const { html, text } = buildOtpEmail({
    otpCode: input.code,
    recipientName: input.recipientName,
    appName,
    expiresInMinutes: input.expiresInMinutes,
  });

  const result = await emailSender.send(
    {
      from: config.from,
      to: [email],
      subject:
        config.subject ?? `Your ${appName} verification code: ${input.code}`,
      html,
      text,
    },
    {
      idempotencyKey: `otp-email/${email}/${input.code}`,
    },
  );

  if (result.error) {
    throw new Error(
      `Failed to send OTP email (${result.error.name}): ${result.error.message}`,
    );
  }

  return result;
}

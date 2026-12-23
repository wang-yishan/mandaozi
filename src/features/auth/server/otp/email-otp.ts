import type { ResendSender } from "@/lib/resend";
import { getResendSender, type EmailSendResult } from "@/lib/resend";

import { OtpEmailTemplate } from "./email-otp-template";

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
 * This keeps OTP delivery logic independent from the Resend SDK (DIP) while
 * reusing the shared email module.
 */
export async function sendEmailOtp(
  input: SendEmailOtpInput,
  config: SendEmailOtpConfig,
  deps: SendEmailOtpDeps = {},
): Promise<EmailSendResult> {
  const emailSender = deps.emailSender ?? getResendSender();
  const appName = config.appName ?? "Mandaozi";
  const email = normalizeEmail(input.email);

  return emailSender.send(
    {
      from: config.from,
      to: [email],
      subject:
        config.subject ?? `${input.code} adalah kode verifikasi ${appName}`,
      react: OtpEmailTemplate({
        otpCode: input.code,
        recipientName: input.recipientName,
        appName,
        expiresInMinutes: input.expiresInMinutes,
      }),
    },
    {
      idempotencyKey: `otp-email/${email}/${input.code}`,
    },
  );
}

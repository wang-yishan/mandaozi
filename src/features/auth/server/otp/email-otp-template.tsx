import { AUTH_OTP_TTL_MINUTES } from "./config";

export type OtpEmailTemplateProps = {
  otpCode: string;
  recipientName?: string;
  appName?: string;
  expiresInMinutes?: number;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const EMAIL_ASSET_BASE_URL = "https://mandaozi.com";

/**
 * Simple OTP email with footer banner.
 * Returns both HTML and plain-text versions.
 */
export function buildOtpEmail({
  otpCode,
  recipientName,
  appName = "Mandaozi",
  expiresInMinutes = AUTH_OTP_TTL_MINUTES,
}: OtpEmailTemplateProps): { html: string; text: string } {
  const safeName = recipientName?.trim()
    ? escapeHtml(recipientName.trim())
    : "";
  const greeting = safeName
    ? `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#111827;">Hi, ${safeName}!</p>`
    : "";
  const safeAppName = escapeHtml(appName);
  const safeCode = escapeHtml(otpCode);
  const minutes = Number.isFinite(expiresInMinutes)
    ? Math.max(1, Math.round(expiresInMinutes))
    : 5;
  const headerImageUrl = `${EMAIL_ASSET_BASE_URL}/email-header-short.png`;
  const footerImageUrl = `${EMAIL_ASSET_BASE_URL}/email-footer.png`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Your ${safeAppName} verification code</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f6f7fb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f7fb;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:0;line-height:0;font-size:0;">
                <img
                  src="${headerImageUrl}"
                  alt="${safeAppName}"
                  width="480"
                  style="display:block;width:100%;max-width:480px;height:auto;border:0;outline:none;text-decoration:none;"
                />
              </td>
            </tr>
            <tr>
              <td style="padding:32px 24px;">
                ${greeting}<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#111827;">
                  Your ${safeAppName} verification code is:
                </p>
                <p style="margin:0 0 20px;font-size:32px;line-height:40px;font-weight:700;letter-spacing:6px;color:#111827;">
                  ${safeCode}
                </p>
                <p style="margin:0 0 12px;font-size:14px;line-height:22px;color:#374151;">
                  This code expires in ${minutes} minutes.
                </p>
                <p style="margin:0 0 20px;font-size:14px;line-height:22px;color:#374151;">
                  If you did not request this code, please ignore this email.
                </p>
                <p style="margin:0;font-size:14px;line-height:22px;color:#111827;">
                  The ${safeAppName} Team
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0;line-height:0;font-size:0;">
                <img
                  src="${footerImageUrl}"
                  alt="${safeAppName}"
                  width="480"
                  style="display:block;width:100%;max-width:480px;height:auto;border:0;outline:none;text-decoration:none;"
                />
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    ...(safeName ? [`Hi, ${recipientName?.trim()}!`, ""] : []),
    `Your ${appName} verification code is:`,
    "",
    otpCode,
    "",
    `This code expires in ${minutes} minutes.`,
    "",
    "If you did not request this code, please ignore this email.",
    "",
    `The ${appName} Team`,
  ];

  return { html, text: textLines.join("\n") };
}

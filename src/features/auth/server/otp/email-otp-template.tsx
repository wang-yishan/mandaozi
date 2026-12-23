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
  expiresInMinutes = 5,
}: OtpEmailTemplateProps): { html: string; text: string } {
  const safeName = recipientName?.trim()
    ? escapeHtml(recipientName.trim())
    : "";
  const greeting = safeName ? `Halo, ${safeName}!` : "Halo!";
  const safeAppName = escapeHtml(appName);
  const safeCode = escapeHtml(otpCode);
  const minutes = Number.isFinite(expiresInMinutes)
    ? Math.max(1, Math.round(expiresInMinutes))
    : 5;
  const headerImageUrl = `${EMAIL_ASSET_BASE_URL}/email-header-short.png`;
  const footerImageUrl = `${EMAIL_ASSET_BASE_URL}/email-footer.png`;

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kode Verifikasi ${safeAppName}</title>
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
              <td style="padding:32px 24px;text-align:center;">
                <p style="margin:0 0 12px;font-size:16px;line-height:24px;">${greeting}</p>
                <p style="margin:0 0 16px;font-size:14px;line-height:22px;color:#374151;">
                  Kode verifikasi ${safeAppName} kamu:
                </p>
                <p style="margin:0 0 16px;font-size:32px;line-height:40px;font-weight:700;letter-spacing:8px;color:#111827;">
                  ${safeCode}
                </p>
                <p style="margin:0;font-size:13px;line-height:20px;color:#6b7280;">
                  Berlaku ${minutes} menit. Jangan bagikan kode ini.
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
          <p style="margin:16px 0 0;font-size:12px;line-height:18px;color:#9ca3af;">
            &copy; ${safeAppName}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    greeting,
    "",
    `Kode verifikasi ${appName} kamu: ${otpCode}`,
    `Berlaku ${minutes} menit. Jangan bagikan kode ini.`,
  ].join("\n");

  return { html, text };
}

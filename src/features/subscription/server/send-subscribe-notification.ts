import { getBrandLogoUrl } from "@/lib/brand";
import type { EmailMessage, EmailSendResult } from "@/lib/resend";
import { getResendSender } from "@/lib/resend";

export type SendSubscribeNotificationInput = {
  email: string;
  appName?: string;
  siteUrl?: string;
};

/** Hasil pengiriman notifikasi subscribe. */
export type SendSubscribeNotificationResult = EmailSendResult;

/**
 * Mengirim email notifikasi sambutan saat user subscribe.
 *
 * Menggunakan abstraksi ResendSender sehingga provider email dapat
 * ditukar tanpa mengubah business logic.
 */
export async function sendSubscribeNotification(
  input: SendSubscribeNotificationInput,
): Promise<SendSubscribeNotificationResult> {
  const sender = getResendSender();

  const message: EmailMessage = {
    from: process.env.EMAIL_FROM ?? "Mandaozi <no-reply@mandaozi.com>",
    to: [input.email],
    subject: "Terima kasih sudah subscribe",
    html: subscribeNotificationHtml(input),
  };

  const result = await sender.send(message);

  if (result.error) {
    console.error("[sendSubscribeNotification] gagal mengirim email", {
      email: input.email,
      error: result.error,
    });
  }

  return result;
}

function subscribeNotificationHtml(
  input: SendSubscribeNotificationInput,
): string {
  const appName = input.appName ?? "Mandaozi";
  const siteUrl = input.siteUrl ?? "https://mandaozi.com";
  const logoUrl = getBrandLogoUrl("light");

  return `
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Terima kasih sudah subscribe</title>
  </head>
  <body style="margin:0; padding:0; font-family:'Segoe UI',Arial,sans-serif; background:#f5f7fb; color:#182033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 10px 30px rgba(79,70,229,0.08);">
            <tr>
              <td align="center" style="background:linear-gradient(135deg,#4f46e5,#7c3aed); padding:32px 24px;">
                <img src="${logoUrl}" alt="Mandaozi" width="44" height="44" style="display:block; margin:0 auto 12px; width:44px; height:44px;" />
                <div style="margin:0 0 14px; font-size:14px; font-weight:700; letter-spacing:0.08em; color:#ffffff;">Mandaozi</div>
                <h1 style="margin:0; font-size:24px; font-weight:800; color:#ffffff; letter-spacing:-0.5px;">Terima kasih sudah subscribe! 🎉</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 24px;">
                <p style="margin:0 0 16px; font-size:16px; line-height:1.6;">Halo, <strong style="color:#4f46e5;">${input.email}</strong>.</p>
                <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#475569;">Kamu resmi masuk ke daftar update <strong>${appName}</strong>. Kami akan kirim info terbaru soal materi belajar Mandarin, fitur baru, dan promo kelas.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="center" style="padding:0 0 24px 0;">
                      <a href="${siteUrl}" style="display:inline-block; background:#4f46e5; color:#ffffff; text-decoration:none; font-weight:700; font-size:15px; padding:14px 28px; border-radius:12px; border:2px solid #4f46e5;">Buka ${appName}</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0; font-size:13px; line-height:1.6; color:#94a3b8;">Jika kamu merasa tidak mendaftar, abaikan email ini.</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:24px; border-top:1px solid #e3e8f2;">
                <p style="margin:0; font-size:12px; color:#94a3b8;">© 2026 ${appName}. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
}

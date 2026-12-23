import { NextResponse } from "next/server";
import { z } from "zod";
import { getBrandLogoUrl } from "@/lib/brand";
import { getResendSender } from "@/lib/resend";

const TestEmailSchema = z.object({
  to: z.string().email("Email tujuan tidak valid."),
  subject: z.string().min(1, "Subjek wajib diisi.").optional(),
  html: z.string().optional(),
  text: z.string().optional(),
});

/**
 * Endpoint untuk menguji pengiriman email melalui Resend.
 *
 * Gunakan hanya untuk development/staging. Jangan expose ke production
 * tanpa otentikasi/rate limiting tambahan.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json" },
      { status: 400 },
    );
  }

  const parsed = TestEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { to, subject, html: customHtml, text } = parsed.data;

  const html = customHtml ?? testEmailTemplate(to);

  const message = {
    from: process.env.EMAIL_FROM || "Mandaozi Test <noreply@mandaozi.com>",
    to: [to],
    subject: subject ?? "🧪 Test Email dari Mandaozi",
    html,
    ...(text ? { text } : {}),
  };

  try {
    const sender = getResendSender();
    const result = await sender.send(message);

    if (result.error) {
      return NextResponse.json(
        {
          ok: false,
          error: "email_send_failed",
          message: result.error.message,
          code: result.error.name,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Test email berhasil dikirim.",
        data: result.data,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "email_send_failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

function testEmailTemplate(to: string): string {
  const logoUrl = getBrandLogoUrl("light");
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://mandaozi.com";

  return `
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Test Email - Mandaozi</title>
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
                <h1 style="margin:0; font-size:24px; font-weight:800; color:#ffffff; letter-spacing:-0.5px;">🧪 Test Email Berhasil!</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 24px;">
                <p style="margin:0 0 16px; font-size:16px; line-height:1.6;">Halo, <strong style="color:#4f46e5;">${to}</strong>.</p>
                <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#475569;">Ini adalah email uji coba dari platform Mandaozi menggunakan Resend. Jika kamu menerima email ini, konfigurasi email sudah berfungsi dengan baik.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="center" style="padding:0 0 24px 0;">
                      <a href="${siteUrl}" style="display:inline-block; background:#4f46e5; color:#ffffff; text-decoration:none; font-weight:700; font-size:15px; padding:14px 28px; border-radius:12px; border:2px solid #4f46e5;">Buka Mandaozi</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0; font-size:13px; line-height:1.6; color:#94a3b8;">Jika kamu tidak meminta email ini, abaikan saja.</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:24px; border-top:1px solid #e3e8f2;">
                <p style="margin:0; font-size:12px; color:#94a3b8;">© 2026 Mandaozi. All rights reserved.</p>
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

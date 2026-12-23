import { NextResponse } from "next/server";
import { z } from "zod";
import { getResendSender } from "@/lib/resend";
import { WelcomeEmailTemplate } from "@/features/subscription/server/welcome-email-template";

const SendEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1),
  html: z.string().optional(),
  text: z.string().optional(),
});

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

  const parsed = SendEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "invalid_payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { to, subject, html: customHtml, text } = parsed.data;

  // Gunakan template HTML default jika tidak disediakan custom html
  const html = customHtml ?? WelcomeEmailTemplate({ email: to });

  const message: {
    from: string;
    to: string[];
    subject: string;
    html?: string;
    text?: string;
  } = {
    from: process.env.EMAIL_FROM || "Mandaozi <no-reply@mandaozi.com>",
    to: [to],
    subject,
    html,
  };

  if (text !== undefined) message.text = text;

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

    return NextResponse.json({ ok: true, data: result.data });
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

import { NextResponse } from "next/server";
import {
  isValidSubscriptionEmail,
  subscribeEmail,
} from "@/features/subscription/server/subscribe-email";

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

  const rawEmail = (body as { email?: unknown })?.email;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const rawLocale = (body as { locale?: unknown })?.locale;
  const locale = typeof rawLocale === "string" ? rawLocale : null;
  const rawSource = (body as { source?: unknown })?.source;
  const source = typeof rawSource === "string" ? rawSource : "landing";

  if (!isValidSubscriptionEmail(email)) {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 400 },
    );
  }

  const result = await subscribeEmail({ email, locale, source });

  if (!result.ok) {
    const status = result.error === "invalid_email" ? 400 : 500;
    return NextResponse.json({ ok: false, error: result.error }, { status });
  }

  const response: {
    ok: boolean;
    alreadySubscribed: boolean;
    emailSent: boolean;
    data?: { id: string };
    emailError?: { message: string; code?: string; retryable: boolean };
  } = {
    ok: result.ok,
    alreadySubscribed: result.alreadySubscribed,
    emailSent: result.emailSent,
  };

  if ("data" in result && result.data) {
    response.data = result.data;
  }

  if ("emailError" in result && result.emailSent === false) {
    response.emailError = result.emailError;
  }

  return NextResponse.json(response);
}

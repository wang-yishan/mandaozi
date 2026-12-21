"use client";

import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/features/auth/client/auth-client";
import { revokeAdminSessionForCurrentBrowser } from "@/features/auth/server/session-actions";
import { useLocale, useTranslation } from "@/i18n/hooks";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z"
      />
    </svg>
  );
}

function getSafePath(nextPath?: string) {
  return nextPath?.startsWith("/") && !nextPath.startsWith("//")
    ? nextPath
    : "/dashboard";
}

export function GoogleSignInButton({
  nextPath,
  mode = "login",
}: {
  nextPath?: string;
  mode?: "login" | "signup";
}) {
  const t = useTranslation("auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callbackFailed = searchParams.get("auth_error") === "google";

  async function signInWithGoogle() {
    setPending(true);
    setError(null);

    try {
      // Keep one active session per browser: end an admin session first.
      await revokeAdminSessionForCurrentBrowser().catch(() => undefined);

      const prefix = `/${locale}`;
      const errorPath = mode === "signup" ? "/signup" : "/login";
      const { error } = await authClient.signIn.social({
        provider: "google",
        // Better Auth handles both new and existing Google accounts here.
        // Existing accounts are signed in (no duplicate registration).
        callbackURL: `${prefix}${getSafePath(nextPath)}`,
        errorCallbackURL: `${prefix}${errorPath}?auth_error=google`,
        // For existing users clicking "sign up", this keeps them on a safe path.
        newUserCallbackURL: `${prefix}${getSafePath(nextPath)}`,
      });

      if (error) setError(error.message ?? t("google.error"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {(callbackFailed || error) && (
        <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
          {error ?? t("google.error")}
        </div>
      )}

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--bg)] disabled:opacity-60"
      >
        {pending ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        {t("google.continue")}
      </button>
    </div>
  );
}

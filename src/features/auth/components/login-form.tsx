"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { authClient } from "@/features/auth/client/auth-client";
import { invalidateAppSession } from "@/features/auth/client/session-query";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import {
  type IdentifierMethod,
  IdentifierToggle,
} from "@/features/auth/components/identifier-toggle";
import { revokeAdminSessionForCurrentBrowser } from "@/features/auth/server/session-actions";
import { type LoginInput, loginSchema } from "@/features/auth/shared/schemas";
import { useTranslation } from "@/i18n/hooks";
import { Link, useRouter } from "@/i18n/navigation";

function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, "");
}

function getLoginErrorKey(error: {
  message?: string | null;
  status?: number;
  code?: string | null;
}) {
  const code = (error.code ?? "").toUpperCase();
  const message = (error.message ?? "").toUpperCase();

  if (
    code.includes("PHONE_NUMBER_NOT_VERIFIED") ||
    message.includes("PHONE_NUMBER_NOT_VERIFIED")
  ) {
    return { key: "errors.phoneNotVerified" as const, showSignupLink: true };
  }

  if (
    code.includes("UNEXPECTED_ERROR") ||
    message.includes("UNEXPECTED_ERROR")
  ) {
    return { key: "errors.unexpected" as const, showSignupLink: true };
  }

  if (
    code.includes("INVALID_PHONE_NUMBER_OR_PASSWORD") ||
    message.includes("INVALID_PHONE_NUMBER_OR_PASSWORD") ||
    code.includes("INVALID_EMAIL_OR_PASSWORD") ||
    message.includes("INVALID_EMAIL_OR_PASSWORD") ||
    error.status === 401
  ) {
    return { key: "errors.invalidCredentials" as const, showSignupLink: false };
  }

  return { key: null, showSignupLink: false };
}

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const t = useTranslation("auth");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<IdentifierMethod>("phone");
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showSignupLink, setShowSignupLink] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema) as Resolver<LoginInput>,
    defaultValues: {
      method: "phone",
      phoneNumber: "",
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  function switchMethod(next: IdentifierMethod) {
    setMethod(next);
    form.setValue("method", next);
    form.clearErrors("phoneNumber");
    form.clearErrors("email");
    setServerError(null);
    setShowSignupLink(false);
  }

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    setShowSignupLink(false);

    // Mutually exclusive roles per browser: a user login revokes an active
    // admin session instead of only overwriting its cookie.
    await revokeAdminSessionForCurrentBrowser().catch(() => undefined);

    const result =
      values.method === "email"
        ? await authClient.signIn.email({
            email: values.email.trim().toLowerCase(),
            password: values.password,
            rememberMe: values.rememberMe,
          })
        : await authClient.signIn.phoneNumber({
            phoneNumber: normalizePhone(values.phoneNumber),
            password: values.password,
            rememberMe: values.rememberMe,
          });

    if (result.error) {
      const mapped = getLoginErrorKey(result.error);
      setServerError(
        mapped.key
          ? t(mapped.key)
          : result.error.message || t("errors.generic"),
      );
      setShowSignupLink(mapped.showSignupLink);
      return;
    }

    await invalidateAppSession(queryClient);

    const target =
      nextPath?.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : "/dashboard";
    router.push(target);
    router.refresh();
  }

  const identifierError =
    method === "email"
      ? form.formState.errors.email?.message
      : form.formState.errors.phoneNumber?.message;

  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black">{t("login.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {t("login.subtitle")}
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...form.register("method")} value={method} />

        <div className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-bold">
            {method === "email" ? (
              <Mail size={16} className="text-[var(--primary)]" />
            ) : (
              <MessageCircle size={16} className="text-[var(--primary)]" />
            )}
            {method === "email" ? t("fields.email") : t("fields.phone")}
          </span>
          <div className="mb-2">
            <IdentifierToggle value={method} onChange={switchMethod} />
          </div>
          {method === "email" ? (
            <input
              {...form.register("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={t("fields.emailPlaceholder")}
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
          ) : (
            <input
              {...form.register("phoneNumber")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t("fields.phonePlaceholder")}
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
          )}
          {identifierError && (
            <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {identifierError}
            </p>
          )}
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold">
            {t("fields.password")}
          </span>
          <div className="relative">
            <input
              {...form.register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("fields.passwordPlaceholder")}
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 pr-12 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--bg)]"
              aria-label={
                showPassword
                  ? t("fields.hidePassword")
                  : t("fields.showPassword")
              }
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {form.formState.errors.password && (
            <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {form.formState.errors.password.message}
            </p>
          )}
        </label>

        <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <input
            type="checkbox"
            {...form.register("rememberMe")}
            className="h-4 w-4 rounded border-[var(--line)]"
          />
          {t("login.rememberMe")}
        </label>

        {serverError && (
          <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
            {serverError}
            {showSignupLink ? (
              <>
                {" "}
                <Link
                  href={
                    nextPath
                      ? `/signup?next=${encodeURIComponent(nextPath)}`
                      : "/signup"
                  }
                  className="font-bold underline"
                >
                  {t("login.finishSignup")}
                </Link>
              </>
            ) : null}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : null}
          {t("login.submit")}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--line)]" />
        <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
          {t("google.or")}
        </span>
        <span className="h-px flex-1 bg-[var(--line)]" />
      </div>

      <GoogleSignInButton nextPath={nextPath} />

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        {t("login.noAccount")}{" "}
        <Link
          href={
            nextPath
              ? `/signup?next=${encodeURIComponent(nextPath)}`
              : "/signup"
          }
          className="font-bold text-[var(--primary)] hover:underline"
        >
          {t("login.signupCta")}
        </Link>
      </p>
    </div>
  );
}

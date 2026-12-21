"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { authClient } from "@/features/auth/client/auth-client";
import { invalidateAppSession } from "@/features/auth/client/session-query";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { completePhoneSignupAction } from "@/features/auth/server/registration";
import { revokeAdminSessionForCurrentBrowser } from "@/features/auth/server/session-actions";
import {
  otpSchema,
  type SignupCompleteInput,
  type SignupPhoneInput,
  signupCompleteSchema,
  signupPhoneSchema,
} from "@/features/auth/shared/schemas";
import { useTranslation } from "@/i18n/hooks";
import { Link, useRouter } from "@/i18n/navigation";

function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, "");
}

type Step = "phone" | "otp" | "complete";

type SignupFormProps = {
  nextPath?: string;
  initialStep?: Step;
  initialPhoneNumber?: string;
  initialName?: string;
};

function getSafeNext(nextPath?: string) {
  return nextPath?.startsWith("/") && !nextPath.startsWith("//")
    ? nextPath
    : "/dashboard";
}

function getOtpErrorKey(message?: string | null) {
  if (!message) return "errors.otpInvalidOrExpired" as const;
  const upper = message.toUpperCase();
  if (upper.includes("TOO_MANY_ATTEMPTS"))
    return "errors.otpTooManyAttempts" as const;
  if (upper.includes("OTP_EXPIRED")) return "errors.otpExpired" as const;
  if (upper.includes("INVALID_OTP") || upper.includes("OTP_NOT_FOUND"))
    return "errors.otpInvalid" as const;
  return null;
}

export function SignupForm({
  nextPath,
  initialStep = "phone",
  initialPhoneNumber = "",
  initialName = "",
}: SignupFormProps) {
  const t = useTranslation("auth");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>(initialStep);
  const [phoneNumber, setPhoneNumber] = useState(
    normalizePhone(initialPhoneNumber),
  );
  const [otpCode, setOtpCode] = useState("");
  const [info, setInfo] = useState<string | null>(
    initialStep === "complete" ? t("signup.verifiedInfo") : null,
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  const phoneForm = useForm<SignupPhoneInput>({
    resolver: zodResolver(signupPhoneSchema) as Resolver<SignupPhoneInput>,
    defaultValues: {
      phoneNumber: initialPhoneNumber,
    },
  });

  const completeForm = useForm<SignupCompleteInput>({
    resolver: zodResolver(
      signupCompleteSchema,
    ) as Resolver<SignupCompleteInput>,
    defaultValues: {
      name: initialName,
      password: "",
      confirmPassword: "",
    },
  });

  async function sendOtp(rawPhone: string) {
    setServerError(null);
    setOtpError(null);
    setInfo(null);

    const normalizedPhone = normalizePhone(rawPhone);
    const { error } = await authClient.phoneNumber.sendOtp({
      phoneNumber: normalizedPhone,
    });

    if (error) {
      setServerError(error.message || t("errors.sendOtpFailed"));
      return false;
    }

    setPhoneNumber(normalizedPhone);
    setStep("otp");
    setOtpCode("");
    setInfo(t("signup.otpSentInfo", { phone: normalizedPhone }));
    return true;
  }

  async function onPhoneSubmit(data: SignupPhoneInput) {
    await sendOtp(data.phoneNumber);
  }

  async function onVerifyOtp() {
    setOtpError(null);
    setServerError(null);

    const parsed = otpSchema.safeParse({ phoneNumber, code: otpCode });
    if (!parsed.success) {
      setOtpError(
        parsed.error.issues[0]?.message ?? t("errors.otpInvalidGeneric"),
      );
      return;
    }

    setPending(true);
    try {
      // Mutually exclusive roles per browser: a user signup revokes an active
      // admin session instead of only overwriting its cookie.
      await revokeAdminSessionForCurrentBrowser().catch(() => undefined);

      const verify = await authClient.phoneNumber.verify({
        phoneNumber,
        code: otpCode,
        disableSession: false,
      });

      if (verify.error) {
        const key = getOtpErrorKey(verify.error.message);
        setOtpError(
          key
            ? t(key)
            : (verify.error.message ?? t("errors.otpInvalidOrExpired")),
        );
        return;
      }

      // A session now exists after OTP verification.
      await invalidateAppSession(queryClient);

      setStep("complete");
      setInfo(t("signup.otpVerifiedInfo"));
    } finally {
      setPending(false);
    }
  }

  async function onResendOtp() {
    setOtpError(null);
    setServerError(null);
    await sendOtp(phoneNumber);
  }

  async function onCompleteSubmit(data: SignupCompleteInput) {
    setServerError(null);
    setPending(true);
    try {
      const complete = await completePhoneSignupAction({
        name: data.name,
        newPassword: data.password,
      });

      if (
        complete.error === "UNAUTHORIZED" ||
        complete.error === "AUTH_DISABLED"
      ) {
        setServerError(t("errors.verificationExpired"));
        setStep("phone");
        return;
      }

      if (complete.error === "PASSWORD_ALREADY_SET") {
        setAlreadyRegistered(true);
        setServerError(t("errors.passwordAlreadySet"));
        return;
      }

      if (complete.error === "INVALID_PASSWORD") {
        setServerError(t("errors.invalidPassword"));
        return;
      }

      if (complete.error === "INVALID_NAME") {
        setServerError(t("errors.invalidName"));
        return;
      }
      if (complete.error === "SET_PASSWORD_FAILED") {
        setServerError(t("errors.completeFailed"));
        return;
      }

      await invalidateAppSession(queryClient);

      const target = getSafeNext(nextPath);
      router.push(target);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const loginHref = nextPath
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : "/login";

  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black">{t("signup.title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {step === "phone" && t("signup.subtitlePhone")}
          {step === "otp" && t("signup.subtitleOtp")}
          {step === "complete" && t("signup.subtitleComplete")}
        </p>
      </div>

      <div className="mb-6 flex items-center gap-2 text-xs font-bold">
        {(["phone", "otp", "complete"] as const).map((s, i) => {
          const active = s === step;
          const done =
            (s === "phone" && step !== "phone") ||
            (s === "otp" && step === "complete");
          return (
            <div key={s} className="flex items-center gap-2">
              <span
                className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5 ${
                  done
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : active
                      ? "border-[var(--primary)] text-[var(--primary)]"
                      : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {done ? <CheckCircle2 size={14} /> : i + 1}
              </span>
              <span
                className={active ? "text-[var(--ink)]" : "text-[var(--muted)]"}
              >
                {s === "phone"
                  ? t("signup.stepPhone")
                  : s === "otp"
                    ? t("signup.stepOtp")
                    : t("signup.stepAccount")}
              </span>
              {i < 2 ? <span className="text-[var(--line)]">/</span> : null}
            </div>
          );
        })}
      </div>

      {step === "phone" && (
        <form
          onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
          className="space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 flex items-center gap-2 text-sm font-bold">
              <MessageCircle size={16} className="text-[var(--primary)]" />
              {t("signup.stepPhone")}
            </span>
            <input
              {...phoneForm.register("phoneNumber")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+6281234567890"
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
            {phoneForm.formState.errors.phoneNumber && (
              <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                {phoneForm.formState.errors.phoneNumber.message}
              </p>
            )}
          </label>

          {serverError && (
            <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={phoneForm.formState.isSubmitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-60"
          >
            {phoneForm.formState.isSubmitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : null}
            {t("signup.sendOtp")}
          </button>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--line)]" />
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              {t("google.or")}
            </span>
            <span className="h-px flex-1 bg-[var(--line)]" />
          </div>

          <GoogleSignInButton nextPath={nextPath} mode="signup" />
        </form>
      )}

      {step === "otp" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--muted)]">
            {t("signup.otpSentTo")}{" "}
            <span className="font-bold text-[var(--ink)]">{phoneNumber}</span>.
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">
              {t("signup.otpCode")}
            </span>
            <input
              value={otpCode}
              onChange={(e) =>
                setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-center text-lg font-bold tracking-[0.3em] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
            {otpError && (
              <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                {otpError}
              </p>
            )}
          </label>

          {info && <p className="text-xs text-[var(--muted)]">{info}</p>}
          {serverError && (
            <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
              {serverError}
            </div>
          )}

          <button
            type="button"
            onClick={onVerifyOtp}
            disabled={pending}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-60"
          >
            {pending ? <Loader2 size={18} className="animate-spin" /> : null}
            {t("signup.verifyOtp")}
          </button>

          <div className="flex items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setOtpCode("");
                setOtpError(null);
                setServerError(null);
                setInfo(null);
              }}
              className="inline-flex items-center gap-1 font-bold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft size={14} /> {t("signup.changeNumber")}
            </button>
            <button
              type="button"
              onClick={onResendOtp}
              disabled={pending}
              className="font-bold text-[var(--primary)] hover:underline disabled:opacity-60"
            >
              {t("signup.resendOtp")}
            </button>
          </div>
        </div>
      )}

      {step === "complete" && (
        <form
          onSubmit={completeForm.handleSubmit(onCompleteSubmit)}
          className="space-y-4"
        >
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--muted)]">
            {t("signup.phoneVerified")}{" "}
            <span className="font-bold text-[var(--ink)]">{phoneNumber}</span>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">
              {t("signup.name")}
            </span>
            <input
              {...completeForm.register("name")}
              type="text"
              autoComplete="name"
              placeholder={t("signup.namePlaceholder")}
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
            {completeForm.formState.errors.name && (
              <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                {completeForm.formState.errors.name.message}
              </p>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">
              {t("fields.password")}
            </span>
            <div className="relative">
              <input
                {...completeForm.register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("signup.passwordMin")}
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
            {completeForm.formState.errors.password && (
              <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                {completeForm.formState.errors.password.message}
              </p>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">
              {t("signup.confirmPassword")}
            </span>
            <input
              {...completeForm.register("confirmPassword")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("signup.confirmPasswordPlaceholder")}
              className="h-12 w-full rounded-xl border border-[var(--input-border)] bg-[var(--input)] px-4 text-[15px] outline-none focus:border-[var(--primary)] focus:[box-shadow:var(--focus-ring)]"
            />
            {completeForm.formState.errors.confirmPassword && (
              <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                {completeForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </label>

          {info && <p className="text-xs text-[var(--muted)]">{info}</p>}
          {serverError && (
            <div className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]">
              {serverError}
              {alreadyRegistered ? (
                <>
                  {" "}
                  <Link href={loginHref} className="font-bold underline">
                    {t("signup.loginCta")}
                  </Link>
                </>
              ) : null}
            </div>
          )}

          <button
            type="submit"
            disabled={
              pending ||
              completeForm.formState.isSubmitting ||
              alreadyRegistered
            }
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] disabled:opacity-60"
          >
            {pending || completeForm.formState.isSubmitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : null}
            {alreadyRegistered
              ? t("signup.alreadyRegistered")
              : t("signup.completeRegistration")}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        {t("signup.haveAccount")}{" "}
        <Link
          href={loginHref}
          className="font-bold text-[var(--primary)] hover:underline"
        >
          {t("signup.loginCta")}
        </Link>
      </p>
    </div>
  );
}

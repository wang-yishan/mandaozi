"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronRight, Copy, Lock, LogOut, RotateCcw, User, Wallet } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { getMyReferralCodeAction } from "@/app/actions/intensive";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { FullScreenLoading } from "@/components/ui/full-screen-loading";
import { SaveIndicator } from "@/components/ui/save-indicator";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/features/auth/client/auth-client";
import {
  clearAppSession,
  useAppSession,
} from "@/features/auth/client/session-query";
import { useLearnerStore } from "@/store/learner-store";

export function ProfileAccountPage() {
  const t = useTranslation("profile");
  const locale = useLocale();
  const s = useLearnerStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useAppSession();
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralCopied, setReferralCopied] = useState(false);
  const [referralLoading, setReferralLoading] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    setReferralLoading(true);
    getMyReferralCodeAction()
      .then((res) => setReferralCode(res.referralCode))
      .catch(() => setReferralCode(null))
      .finally(() => setReferralLoading(false));
  }, [session?.user?.id]);

  async function handleCopyReferralCode() {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setReferralCopied(true);
      window.setTimeout(() => setReferralCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  async function handleCopyReferralLink() {
    if (!referralCode) return;
    try {
      const url = `${window.location.origin}/${locale}/kelas-mandarin?ref=${encodeURIComponent(referralCode)}`;
      await navigator.clipboard.writeText(url);
      setReferralCopied(true);
      window.setTimeout(() => setReferralCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      // Real logout: revoke the server session + clear the session cookie.
      // Only clear the client cache when logout actually succeeded.
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(t("signOutFailed"));
        return;
      }

      clearAppSession(queryClient);
      try {
        localStorage.removeItem("mandaozi-learner-v1");
        localStorage.removeItem("mandaozi-phonics-v1");
      } catch {
        // ignore storage errors
      }
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <section className="max-w-[760px] mx-auto space-y-4">
      {isSigningOut ? <FullScreenLoading label={t("signingOut")} /> : null}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-black">{t("accountTitle")}</h1>
          <p className="text-sm text-[var(--muted)]">{t("accountDesc")}</p>
        </div>
        <SaveIndicator />
      </div>
      <PageSubnav />

      <Card className="p-5">
        <h2 className="text-lg font-black">{t("accountSection")}</h2>
        <div className="mt-3 rounded-2xl border border-[var(--line)] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
              <User size={20} />
            </div>
            <div className="min-w-0">
              <div className="font-bold truncate">
                {session?.user?.name || t("userFallback")}
              </div>
              <div className="text-sm text-[var(--muted)] truncate">
                {session?.user?.phoneNumber || session?.user?.email || "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger-bg)] text-left text-[var(--danger)]"
          >
            <span className="flex items-center gap-2 font-bold">
              <LogOut size={18} /> {t("signOut")}
            </span>
            <ChevronRight size={18} />
          </button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-black">{t("referralTitle")}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("referralDesc")}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-sm font-bold tracking-wider text-[var(--ink)]">
            {referralLoading ? t("loading") : referralCode ?? "—"}
          </code>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyReferralCode}
              disabled={!referralCode || referralLoading}
              className="btn-ghost inline-flex items-center justify-center gap-1 text-sm disabled:opacity-60"
              style={{ minHeight: "auto", padding: "8px 12px" }}
            >
              {referralCopied ? <Check size={16} /> : <Copy size={16} />}
              {referralCopied ? t("copied") : t("copyCode")}
            </button>
            <button
              type="button"
              onClick={handleCopyReferralLink}
              disabled={!referralCode || referralLoading}
              className="btn-ghost inline-flex items-center justify-center gap-1 text-sm disabled:opacity-60"
              style={{ minHeight: "auto", padding: "8px 12px" }}
            >
              {referralCopied ? <Check size={16} /> : <Copy size={16} />}
              {referralCopied ? t("copied") : t("copyLink")}
            </button>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-black">{t("accountMore")}</h2>
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => {
              s.resetOnboarding();
              s.showToast(t("onboardingReset"));
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--line)] text-left"
          >
            <span className="flex items-center gap-2 font-bold">
              <RotateCcw size={18} /> {t("reviewOnboarding")}
            </span>
            <ChevronRight size={18} className="text-[var(--muted)]" />
          </button>
          <button
            type="button"
            onClick={() => router.push("/features/privacy")}
            className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--line)] text-left"
          >
            <span className="flex items-center gap-2 font-bold">
              <Lock size={18} /> {t("privacySecurity")}
            </span>
            <ChevronRight size={18} className="text-[var(--muted)]" />
          </button>
          <button
            type="button"
            onClick={() => router.push("/features/subscription")}
            className="w-full flex items-center justify-between p-4 rounded-2xl border border-[var(--line)] text-left"
          >
            <span className="flex items-center gap-2 font-bold">
              <Wallet size={18} /> {t("subscriptionBilling")}
            </span>
            <ChevronRight size={18} className="text-[var(--muted)]" />
          </button>
        </div>
      </Card>
    </section>
  );
}

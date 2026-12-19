"use client";

import { Sparkles, X } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { useEffect, useId, useRef, useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { toIntlLocale } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import type { CultivationProfile } from "@mandaozi/business/home-dashboard";

const AVATAR_OPTIONS = [
  "🧙🏻‍♂️",
  "🧝🏻‍♂️",
  "🧑🏻‍🎓",
  "👸🏻",
  "🥷🏻",
  "🧚🏻",
  "🧙🏻‍♀️",
  "🧑🏻‍🚀",
] as const;

const DEFAULT_AVATAR = AVATAR_OPTIONS[0];

interface CultivatorHeroProps {
  profile: CultivationProfile;
}

export function CultivatorHero({ profile }: CultivatorHeroProps) {
  const t = useTranslation("dashboard");
  const locale = useLocale() as AppLocale;
  const intlLocale = toIntlLocale(locale);
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const expRemaining = Math.max(0, profile.nextLevelExp - profile.currentExp);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <section
      aria-label={t("playerAvatar")}
      className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] shadow-[var(--shadow-card)]"
    >
      <div className="grid md:grid-cols-2">
        <div
          className="relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden px-6 py-10"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--primary) 55%, #1a1a3a) 0%, color-mix(in srgb, var(--primary) 28%, #141833) 35%, color-mix(in srgb, var(--surface) 92%, #0f1530) 66%, var(--surface) 100%)",
          }}
        >
          <div
            className="absolute h-60 w-60 rounded-full border border-white/20"
            aria-hidden="true"
          />
          <div
            className="absolute h-48 w-48 rounded-full border border-[var(--accent)]/25"
            aria-hidden="true"
          />
          <div
            className="absolute h-40 w-40 rounded-full bg-[var(--primary)]/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="relative z-10 text-[112px] leading-none sm:text-[128px]"
            role="img"
            aria-label={t("spiritualAvatar")}
          >
            {avatar}
          </div>
          <p className="relative z-10 mt-5 text-[10px] font-bold tracking-[0.3em] text-white/80">
            {t("spiritualAvatar").toUpperCase()}
          </p>
          <Sparkles
            size={18}
            className="absolute right-10 top-10 text-[var(--accent)]/80"
            aria-hidden="true"
          />
          <Sparkles
            size={14}
            className="absolute bottom-12 left-10 text-white/60"
            aria-hidden="true"
          />
        </div>

        <div className="flex flex-col justify-center bg-[var(--surface)] p-6 sm:p-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-2 text-[10px] font-bold tracking-[0.16em] text-[var(--accent)]">
            <Sparkles size={12} aria-hidden="true" />
            {profile.rank.toUpperCase()}
          </span>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
            {profile.name}
          </h1>
          <p className="mt-2 text-sm font-medium text-[var(--muted)]">
            {t("noviceCultivator")}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-black text-[var(--on-primary)] shadow-sm"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 55%, var(--primary)))",
              }}
              aria-hidden="true"
            >
              {profile.level}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                {t("cultivatorLevel")}
              </p>
              <p className="text-lg font-black text-[var(--ink)]">
                {t("level")} {profile.level}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs font-bold">
              <span className="text-[var(--muted)]">{t("cultivationExp")}</span>
              <span className="text-[var(--ink)]">
                {profile.currentExp.toLocaleString(intlLocale)} /{" "}
                {profile.nextLevelExp.toLocaleString(intlLocale)}
              </span>
            </div>
            <ProgressBar
              value={profile.currentExp}
              max={profile.nextLevelExp}
              label={t("expProgress")}
              indicatorClassName="bg-[linear-gradient(90deg,var(--primary),var(--accent))]"
            />
            <p className="text-[11px] text-[var(--muted)]">
              {t("expToNextLevel", {
                count: expRemaining.toLocaleString(intlLocale),
              })}
            </p>
          </div>

          <div className="mt-6">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-[var(--on-primary)] shadow-sm transition hover:opacity-95 focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
            >
              <Sparkles size={16} aria-hidden="true" />
              {t("customizeAvatar")}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-float)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id={titleId}
                  className="text-base font-black text-[var(--ink)]"
                >
                  {t("customizeAvatar")}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {t("chooseAvatar")}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={handleClose}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] transition hover:text-[var(--ink)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
                aria-label={t("closeDialog")}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map((option) => {
                const selected = option === avatar;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAvatar(option)}
                    className={`grid min-h-[56px] place-items-center rounded-2xl border text-3xl transition focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] ${
                      selected
                        ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                        : "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--primary)]/40"
                    }`}
                    aria-pressed={selected}
                    aria-label={option}
                  >
                    <span aria-hidden="true">{option}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[var(--muted)]">
              {t("avatarPreviewHint")}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

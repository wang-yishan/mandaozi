"use client";

import { BookOpen, Flame, Gem, GraduationCap, Sparkles } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { PageSubnav } from "@/components/layout/page-subnav";
import { toIntlLocale } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { buildProfile } from "@/modules/home/domain/dashboard/profile/build-profile";
import { useLearnerStore } from "@/store/learner-store";
import { CultivatorHero } from "./cultivator-hero";

export function PlayerAvatarPage() {
  const t = useTranslation("dashboard");
  const locale = useLocale() as AppLocale;
  const intlLocale = toIntlLocale(locale);

  const xp = useLearnerStore((s) => s.xp);
  const streakDays = useLearnerStore((s) => s.streakDays);
  const wordsMastered = useLearnerStore((s) => s.wordsMastered);
  const lessonsCompleted = useLearnerStore((s) => s.lessonsCompleted);

  const profile = buildProfile({ xp, streakDays });

  const stats = [
    {
      label: t("wordsMastered"),
      value: wordsMastered.toLocaleString(intlLocale),
      icon: BookOpen,
    },
    {
      label: t("streak"),
      value: t("dayStreak", { count: streakDays }),
      icon: Flame,
    },
    {
      label: t("lessonsCompleted"),
      value: lessonsCompleted.toLocaleString(intlLocale),
      icon: GraduationCap,
    },
    {
      label: t("totalXp"),
      value: xp.toLocaleString(intlLocale),
      icon: Sparkles,
    },
  ] as const;

  const details = [
    { label: t("currentRank"), value: profile.rank },
    { label: t("cultivatorLevel"), value: `${t("level")} ${profile.level}` },
    {
      label: t("streak"),
      value: t("dayStreak", { count: profile.streakDays }),
    },
    {
      label: t("rewardBalance"),
      value: t("diamonds", { count: profile.diamonds }),
    },
  ];

  return (
    <section className="mx-auto max-w-[980px] space-y-4">
      <div>
        <h1 className="text-[28px] font-black">{t("playerAvatar")}</h1>
        <p className="text-[var(--muted)]">{t("playerAvatarDesc")}</p>
      </div>
      <PageSubnav />

      <CultivatorHero profile={profile} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--muted)]">
                  {stat.label}
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--bg)] text-[var(--primary)]">
                  <Icon size={16} aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-black text-[var(--ink)]">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-black text-[var(--ink)]">
            {t("characterDetails")}
          </h2>
          <dl className="mt-4 space-y-3">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-3 last:border-b-0 last:pb-0"
              >
                <dt className="text-sm text-[var(--muted)]">{item.label}</dt>
                <dd className="text-sm font-semibold text-[var(--ink)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-black text-[var(--ink)]">
            {t("progress")}
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                <Sparkles size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--ink)]">
                  {t("cultivationExp")}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {profile.currentExp.toLocaleString(intlLocale)} /{" "}
                  {profile.nextLevelExp.toLocaleString(intlLocale)} EXP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                <Gem size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--ink)]">
                  {t("rewardBalance")}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {t("diamonds", { count: profile.diamonds })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import type { CultivationProfile } from "@mandaozi/business/home-dashboard";
import { Flame } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";

interface HomeDashboardHeaderProps {
  profile: Pick<
    CultivationProfile,
    "greetingName" | "rank" | "level" | "streakDays"
  >;
}

export function HomeDashboardHeader({ profile }: HomeDashboardHeaderProps) {
  const t = useTranslation("dashboard");

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold text-[var(--muted)]">
          {t("welcomeBack", { name: profile.greetingName })}
        </p>
        <h1 className="text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
          {t("readyToContinue")}
        </h1>
        <p className="text-sm text-[var(--muted)]">{t("dashboardSubtitle")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--ink)]">
          <Flame
            size={14}
            className="text-[var(--warning)]"
            aria-hidden="true"
          />
          {t("dayStreak", { count: profile.streakDays })}
        </span>
        <span className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--muted)]">
          {profile.rank} · {t("level")} {String(profile.level).padStart(2, "0")}
        </span>
      </div>
    </header>
  );
}

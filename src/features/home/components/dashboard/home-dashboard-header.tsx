"use client";

import { useTranslation } from "@/i18n/hooks";
import type { CultivationProfile } from "@mandaozi/business/home-dashboard";

interface HomeDashboardHeaderProps {
  profile: Pick<CultivationProfile, "greetingName" | "rank" | "level">;
}

export function HomeDashboardHeader({ profile }: HomeDashboardHeaderProps) {
  const t = useTranslation("dashboard");

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[var(--muted)]">
          {t("welcomeBack", { name: profile.greetingName })}
        </p>
        <h1 className="text-3xl font-black tracking-tight text-[var(--ink)] sm:text-[2rem]">
          {t("commandCenter")}
        </h1>
        <p className="max-w-2xl text-sm text-[var(--muted)] sm:text-base">
          {t("commandCenterDesc")}
        </p>
      </div>
      <div className="lg:hidden">
        <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-[var(--muted)]">
          {profile.rank} · {t("level")} {String(profile.level).padStart(2, "0")}
        </div>
      </div>
    </header>
  );
}

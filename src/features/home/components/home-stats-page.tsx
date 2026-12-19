"use client";

import { BarChart3, BookOpen, Flame, Star, Target } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { useLearnerStore } from "@/store/learner-store";
import { toIntlLocale } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";

export function HomeStatsPage() {
  const t = useTranslation("dashboard");
  const locale = useLocale() as AppLocale;
  const intlLocale = toIntlLocale(locale);
  const s = useLearnerStore();
  const stats = [
    { label: t("totalXp"), value: s.xp.toLocaleString(intlLocale), icon: Star },
    { label: t("wordsMastered"), value: String(s.wordsMastered), icon: BookOpen },
    { label: t("lessonsCompleted"), value: String(s.lessonsCompleted), icon: Target },
    { label: t("streak"), value: `${s.streakDays} ${t("daysUnit")}`, icon: Flame },
    { label: t("accuracy"), value: `${s.accuracy}%`, icon: BarChart3 },
    { label: t("favorites"), value: String(s.favorites.length), icon: Star },
  ];

  const weekly = [
    { day: t("dayMon"), value: 40 },
    { day: t("dayTue"), value: 65 },
    { day: t("dayWed"), value: 55 },
    { day: t("dayThu"), value: 80 },
    { day: t("dayFri"), value: 70 },
    { day: t("daySat"), value: 90 },
    { day: t("daySun"), value: Math.min(100, Math.max(30, s.accuracy)) },
  ];

  return (
    <section className="max-w-[980px] mx-auto space-y-4">
      <div>
        <h1 className="text-[28px] font-black">{t("learningStats")}</h1>
        <p className="text-[var(--muted)]">{t("learningStatsDesc")}</p>
      </div>
      <PageSubnav />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4">
              <div className="flex items-center gap-2 text-[var(--muted)]">
                <Icon size={16} />
                <span className="text-xs font-bold">{item.label}</span>
              </div>
              <div className="text-2xl font-black mt-2">{item.value}</div>
            </Card>
          );
        })}
      </div>

      <Card className="p-5">
        <h2 className="text-lg font-black flex items-center gap-2">
          <BarChart3 size={18} /> {t("weeklyActivity")}
        </h2>
        <div className="mt-4 grid grid-cols-7 gap-2 items-end h-[180px]">
          {weekly.map((d) => (
            <div key={d.day} className="flex flex-col items-center gap-2">
              <div className="w-full bg-[var(--bg)] rounded-t-lg overflow-hidden h-[140px] flex items-end">
                <div className="w-full bg-[var(--primary)] rounded-t-lg" style={{ height: `${d.value}%` }} />
              </div>
              <span className="text-xs font-semibold text-[var(--muted)]">{d.day}</span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

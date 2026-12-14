"use client";

import { Award, Flame, Star, Target } from "lucide-react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { SaveIndicator } from "@/components/ui/save-indicator";
import { useLearnerStore } from "@/store/learner-store";
import { toIntlLocale } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";

export function ProfileOverviewPage() {
  const t = useTranslation("profile");
  const locale = useLocale() as AppLocale;
  const intlLocale = toIntlLocale(locale);
  const s = useLearnerStore();
  return (
    <section className="max-w-[760px] mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-black">{t("overviewTitle")}</h1>
          <p className="text-sm text-[var(--muted)]">{t("overviewDesc")}</p>
        </div>
        <SaveIndicator />
      </div>
      <PageSubnav />

      <Card className="p-5">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-[var(--ink)] text-white hanzi text-3xl grid place-items-center">
            你
          </div>
          <div>
            <div className="font-black text-xl">Ikhsan</div>
            <div className="text-sm text-[var(--muted)]">
              {s.level} · {s.xp.toLocaleString(intlLocale)} {t("xp")} · {t("streak")} {s.streakDays} {t("days")}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <Star size={14} /> {t("xp")}
          </div>
          <div className="text-2xl font-black mt-2">{s.xp.toLocaleString(intlLocale)}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <Flame size={14} /> {t("streak")}
          </div>
          <div className="text-2xl font-black mt-2">{s.streakDays} {t("days")}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <Target size={14} /> {t("lessons")}
          </div>
          <div className="text-2xl font-black mt-2">{s.lessonsCompleted}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <Award size={14} /> {t("accuracy")}
          </div>
          <div className="text-2xl font-black mt-2">{s.accuracy}%</div>
        </Card>
      </div>
    </section>
  );
}

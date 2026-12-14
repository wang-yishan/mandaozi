"use client";

import { Award, Flame, Star, Target, Trophy } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { useLearnerStore } from "@/store/learner-store";

export function ProfileAchievementsPage() {
  const t = useTranslation("profile");
  const s = useLearnerStore();
  const achievements = [
    { id: "first-steps", title: t("achFirstStepsTitle"), desc: t("achFirstStepsDesc"), unlocked: s.lessonsCompleted >= 1 || s.completedLessons.length >= 1, icon: Star },
    { id: "streak-7", title: t("achStreak7Title"), desc: t("achStreak7Desc"), unlocked: s.streakDays >= 7, icon: Flame },
    { id: "xp-1000", title: t("achXp1000Title"), desc: t("achXp1000Desc"), unlocked: s.xp >= 1000, icon: Trophy },
    { id: "words-50", title: t("achWords50Title"), desc: t("achWords50Desc"), unlocked: s.wordsMastered >= 50, icon: Target },
    { id: "favorites-5", title: t("achFav5Title"), desc: t("achFav5Desc"), unlocked: s.favorites.length >= 5, icon: Award },
  ];

  return (
    <section className="max-w-[760px] mx-auto space-y-4">
      <div>
        <h1 className="text-[28px] font-black">{t("achievementsTitle")}</h1>
        <p className="text-[var(--muted)]">{t("achievementsDesc")}</p>
      </div>
      <PageSubnav />

      <div className="grid gap-3">
        {achievements.map((a) => {
          const Icon = a.icon;
          return (
            <Card key={a.id} className="p-4 flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
                style={{
                  background: a.unlocked ? "var(--primary-soft)" : "var(--bg)",
                  color: a.unlocked ? "var(--primary)" : "var(--muted)",
                }}
              >
                <Icon size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-black">{a.title}</div>
                <div className="text-sm text-[var(--muted)]">{a.desc}</div>
              </div>
              <span
                className="text-xs font-bold px-2 py-1 rounded-full shrink-0"
                style={{
                  background: a.unlocked ? "#EAF6F0" : "var(--bg)",
                  color: a.unlocked ? "#1D7A52" : "var(--muted)",
                }}
              >
                {a.unlocked ? t("unlocked") : t("locked")}
              </span>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

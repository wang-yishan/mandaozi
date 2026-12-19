"use client";

import { CalendarCheck, CheckCircle2, Flame } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { resolveCompletedLessonDisplay } from "@/modules/world-client/utils/completed-lesson-label";
import { useLearnerStore } from "@/store/learner-store";

export function HomeStreakPage() {
  const t = useTranslation("dashboard");
  const s = useLearnerStore();
  const recentDays = Array.from({ length: 14 }, (_, i) => {
    const day = 14 - i;
    const active = day <= s.streakDays;
    return { dayLabel: `D-${day - 1}`, active };
  });

  return (
    <section className="max-w-[980px] mx-auto space-y-4">
      <div>
        <h1 className="text-[28px] font-black">{t("streakHistory")}</h1>
        <p className="text-[var(--muted)]">{t("streakHistoryDesc")}</p>
      </div>
      <PageSubnav />

      <div className="grid sm:grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <Flame size={16} /> {t("currentStreak")}
          </div>
          <div className="text-3xl font-black mt-2">{s.streakDays} {t("daysUnit")}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <CheckCircle2 size={16} /> {t("lessonsDone")}
          </div>
          <div className="text-3xl font-black mt-2">{s.completedLessons.length}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-[var(--muted)] text-xs font-bold">
            <CalendarCheck size={16} /> {t("todayTasks")}
          </div>
          <div className="text-3xl font-black mt-2">{s.tasksDone.length}/5</div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-lg font-black">{t("last14Days")}</h2>
        <div className="grid grid-cols-7 gap-2 mt-4">
          {recentDays.map((d, idx) => (
            <div
              key={`${d.dayLabel}-${idx}`}
              className="aspect-square rounded-xl grid place-items-center text-[11px] font-bold border"
              style={{
                background: d.active ? "var(--primary-soft)" : "var(--bg)",
                borderColor: d.active ? "var(--primary)" : "var(--line)",
                color: d.active ? "var(--primary)" : "var(--muted)",
              }}
              title={d.active ? t("active") : t("inactive")}
            >
              {d.active ? "✓" : ""}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-black">{t("completedLessonsTitle")}</h2>
        <div className="grid gap-2 mt-4">
          {s.completedLessons.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{t("noLessonsYet")}</p>
          ) : (
            s.completedLessons.map((lesson) => (
              <div
                key={lesson}
                className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg)] border border-[var(--line)]"
              >
                <span className="font-semibold">
                  {resolveCompletedLessonDisplay(lesson).label}
                </span>
                <span className="text-xs font-bold text-[#1D7A52] bg-[#EAF6F0] px-2 py-1 rounded-full">
                  {t("doneLabel")}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </section>
  );
}

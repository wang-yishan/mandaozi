"use client";

import type {
  DailyMission,
  MissionCategory,
} from "@mandaozi/business/home-dashboard";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Dumbbell,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

interface DailyMissionsPanelProps {
  completed: number;
  total: number;
  missions: DailyMission[];
  onToggleMission: (missionId: string) => void;
  variant?: "full" | "compact";
}

export function DailyMissionsPanel({
  completed,
  total,
  missions,
  onToggleMission,
  variant = "full",
}: DailyMissionsPanelProps) {
  const t = useTranslation("dashboard");
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const categoryMeta: Record<
    MissionCategory,
    { label: string; icon: typeof BookOpen; className: string }
  > = {
    learn: {
      label: t("missionLearn"),
      icon: BookOpen,
      className: "bg-[var(--primary-soft)] text-[var(--primary)]",
    },
    practice: {
      label: t("missionPractice"),
      icon: Dumbbell,
      className: "bg-[var(--accent-soft)] text-[var(--accent)]",
    },
    review: {
      label: t("missionReview"),
      icon: RotateCcw,
      className: "bg-[var(--warning-bg)] text-[var(--warning)]",
    },
    assessment: {
      label: t("missionAssessment"),
      icon: Trophy,
      className: "bg-[var(--success-bg)] text-[var(--success)]",
    },
    challenge: {
      label: t("missionChallenge"),
      icon: Sparkles,
      className:
        "bg-[color:color-mix(in_srgb,var(--primary)_10%,var(--surface))] text-[var(--primary)]",
    },
  };

  const nextMission = missions.find((mission) => !mission.completed) ?? null;

  if (variant === "compact") {
    return (
      <section
        aria-labelledby="daily-missions-title"
        className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--muted)]">
              {t("todaysMissions")}
            </p>
            <h2
              id="daily-missions-title"
              className="mt-1 text-lg font-black text-[var(--ink)]"
            >
              {completed}/{total} {t("done").toLowerCase()}
            </h2>
          </div>
          <Link
            href="/dashboard/missions"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full px-3 text-sm font-bold text-[var(--primary)] transition hover:bg-[var(--primary-soft)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
          >
            {t("viewAllMissions")}
          </Link>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]">
            <span>{t("lessonProgress")}</span>
            <span>{percent}%</span>
          </div>
          <ProgressBar
            value={completed}
            max={total || 1}
            label="Daily mission completion"
            indicatorClassName="bg-[linear-gradient(90deg,var(--primary),var(--success))]"
          />
        </div>

        {nextMission ? (
          <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[var(--muted)]">
              {t("nextUp")}
            </p>
            <div className="mt-2 flex items-start gap-3">
              <button
                type="button"
                onClick={() => onToggleMission(nextMission.id)}
                className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition hover:text-[var(--primary)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
                aria-label={nextMission.title}
                aria-pressed={nextMission.completed}
              >
                <Circle size={20} />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const meta = categoryMeta[nextMission.category];
                    const Icon = meta.icon;
                    return (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.className}`}
                      >
                        <Icon size={12} />
                        {meta.label}
                      </span>
                    );
                  })()}
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--muted)]">
                    <Clock3 size={12} />
                    {nextMission.estimatedMinutes} {t("minutesShort")}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-[var(--ink)]">
                  {nextMission.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <Link
                    href={nextMission.href}
                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] rounded-md"
                  >
                    {t("start")}
                  </Link>
                  <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-black text-[var(--primary)] border border-[var(--line)]">
                    +{nextMission.xpReward} {t("xpLabel")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[color:color-mix(in_srgb,var(--success)_25%,var(--line))] bg-[color:color-mix(in_srgb,var(--success-bg)_70%,var(--surface))] p-3">
            <CheckCircle2
              size={20}
              className="shrink-0 text-[var(--success)]"
            />
            <p className="text-sm font-semibold text-[var(--ink)]">
              {t("allMissionsDone")}
            </p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="daily-missions-title"
      className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--muted)]">
            {t("adaptiveDailyMissions")}
          </p>
          <h2
            id="daily-missions-title"
            className="mt-1 text-xl font-black text-[var(--ink)]"
          >
            {t("todaysMissions")}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("commandCenterDesc")}
          </p>
        </div>
        <div className="shrink-0 rounded-2xl bg-[var(--bg)] px-3 py-2 text-right">
          <div className="text-xs font-bold text-[var(--muted)]">
            {t("done")}
          </div>
          <div className="text-lg font-black text-[var(--ink)]">
            {completed} / {total}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]">
          <span>{t("lessonProgress")}</span>
          <span>{percent}%</span>
        </div>
        <ProgressBar
          value={completed}
          max={total || 1}
          label="Daily mission completion"
          indicatorClassName="bg-[linear-gradient(90deg,var(--primary),var(--success))]"
        />
      </div>

      <div className="mt-4 space-y-3">
        {missions.map((mission) => {
          const meta = categoryMeta[mission.category];
          const Icon = meta.icon;
          return (
            <div
              key={mission.id}
              className={`rounded-2xl border p-3 transition ${
                mission.completed
                  ? "border-[color:color-mix(in_srgb,var(--success)_25%,var(--line))] bg-[color:color-mix(in_srgb,var(--success-bg)_70%,var(--surface))]"
                  : "border-[var(--line)] bg-[var(--bg)]"
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleMission(mission.id)}
                  className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition hover:text-[var(--primary)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
                  aria-label={
                    mission.completed ? `${mission.title}` : `${mission.title}`
                  }
                  aria-pressed={mission.completed}
                >
                  {mission.completed ? (
                    <CheckCircle2 size={20} className="text-[var(--success)]" />
                  ) : (
                    <Circle size={20} />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.className}`}
                    >
                      <Icon size={12} />
                      {meta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--muted)]">
                      <Clock3 size={12} />
                      {mission.estimatedMinutes} {t("minutesShort")}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p
                        className={`text-sm font-bold ${mission.completed ? "text-[var(--muted)] line-through" : "text-[var(--ink)]"}`}
                      >
                        {mission.title}
                      </p>
                      <Link
                        href={mission.href}
                        className="mt-1 inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] rounded-md"
                      >
                        {t("start")}
                      </Link>
                    </div>
                    <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-black text-[var(--primary)] border border-[var(--line)]">
                      +{mission.xpReward} {t("xpLabel")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

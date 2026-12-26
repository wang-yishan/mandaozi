"use client";

import type {
  LearningReminder,
  RoadmapPreviewNode,
  SkillMastery,
} from "@mandaozi/business/home-dashboard";
import { ChevronDown, ChevronRight, Map as MapIcon } from "lucide-react";
import { useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

interface ProgressSummaryStripProps {
  roadmapTitle: string;
  roadmapSummary: string;
  roadmapHref: string;
  nodes: RoadmapPreviewNode[];
  skills: SkillMastery[];
  reminders: LearningReminder[];
}

function currentRoadmapPercent(nodes: RoadmapPreviewNode[]): number {
  const current =
    nodes.find(
      (node) => node.status === "current" || node.status === "in-progress",
    ) ??
    nodes.find((node) => node.status === "recommended") ??
    nodes[nodes.length - 1];
  return current?.progressPercent ?? 0;
}

export function ProgressSummaryStrip({
  roadmapTitle,
  roadmapSummary,
  roadmapHref,
  nodes,
  skills,
  reminders,
}: ProgressSummaryStripProps) {
  const t = useTranslation("dashboard");
  const [open, setOpen] = useState(false);

  const currentNode =
    nodes.find(
      (node) => node.status === "current" || node.status === "in-progress",
    ) ??
    nodes.find((node) => node.status === "recommended") ??
    null;
  const percent = currentRoadmapPercent(nodes);
  const focusSkills = skills.filter((skill) => skill.recommended).slice(0, 2);
  const avgMastery =
    skills.length === 0
      ? 0
      : Math.round(
          skills.reduce((sum, skill) => sum + skill.score, 0) / skills.length,
        );

  return (
    <section
      aria-labelledby="progress-summary-title"
      className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-card)]"
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 p-4 text-left focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] rounded-[var(--radius-card)]"
        aria-expanded={open}
        aria-controls="progress-summary-details"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <MapIcon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--muted)]">
            {t("yourProgress")}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--ink)]">
            <span className="truncate">{roadmapTitle}</span>
            <span className="text-[var(--muted)]">{percent}%</span>
            <span className="text-[var(--muted)]">·</span>
            <span className="text-[var(--muted)]">
              {t("mastery")} {avgMastery}%
            </span>
          </div>
        </div>
        <span className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--muted)]">
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div
          id="progress-summary-details"
          className="space-y-4 border-t border-[var(--line)] px-4 pb-4 pt-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--ink)]">
                  {roadmapTitle}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {currentNode ? currentNode.title : roadmapSummary}
                </p>
              </div>
              <Link
                href={roadmapHref}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-sm font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
              >
                {t("viewFullRoadmap")}
                <ChevronRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <ProgressBar
              value={percent}
              label={t("lessonProgress")}
              indicatorClassName="bg-[linear-gradient(90deg,var(--primary),var(--accent))]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--ink)]">
                  {t("masteryOverview")}
                </p>
                <Link
                  href="/dashboard/mastery"
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] rounded-md"
                >
                  {t("openPractice")}
                </Link>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {focusSkills.length > 0
                  ? t("recommendedFocus", {
                      skills: focusSkills
                        .map((skill) => skill.label)
                        .join(", "),
                    })
                  : t("masteryOverviewDesc")}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <p className="text-sm font-bold text-[var(--ink)]">
                {t("learningReminders")}
              </p>
              {reminders.length > 0 ? (
                <ul className="mt-2 space-y-2">
                  {reminders.slice(0, 2).map((reminder) => (
                    <li key={reminder.id}>
                      <Link
                        href={reminder.href}
                        className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl text-sm text-[var(--muted)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)]"
                      >
                        <span className="min-w-0 truncate">
                          {reminder.title}
                        </span>
                        <ChevronRight
                          size={14}
                          className="shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  {t("allDone")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

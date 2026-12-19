"use client";

import { useTranslation } from "@/i18n/hooks";
import { Card } from "@/components/ui/card";
import type { RoadmapNodeDef } from "@mandaozi/business/roadmaps";

interface Props {
  completion: {
    completed: number;
    total: number;
    percentage: number;
    isCompleted: boolean;
  };
  currentStage: string;
  nextNode: RoadmapNodeDef | null;
}

export function RoadmapProgressOverview({
  completion,
  currentStage,
  nextNode,
}: Props) {
  const t = useTranslation("dashboard");
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="p-4 sm:col-span-2 xl:col-span-1">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>{t("overallProgress")}</span>
          <span className="text-[var(--primary)]">{completion.percentage}%</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--line)]">
          <div
            className="h-full rounded-full bg-[var(--primary)] transition-[width]"
            style={{ width: `${completion.percentage}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          {t("topicsCompletedOf", { completed: completion.completed, total: completion.total })}
        </p>
      </Card>

      <Card className="p-4">
        <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
          {t("completedTopics")}
        </div>
        <div className="mt-2 text-2xl font-black">{completion.completed}</div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {t("outOfRoadmapNodes", { total: completion.total })}
        </p>
      </Card>

      <Card className="p-4">
        <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
          {t("currentStageLabel")}
        </div>
        <div className="mt-2 text-lg font-black leading-snug">{currentStage}</div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {completion.isCompleted ? t("journeyCompleted") : t("basedOnRoadmapProgress")}
        </p>
      </Card>

      <Card className="p-4">
        <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
          {completion.isCompleted ? t("statusLabel") : t("nextRecommended")}
        </div>
        <div className="mt-2 text-lg font-black leading-snug">
          {completion.isCompleted ? t("completedLabel") : (nextNode?.title ?? t("allDone"))}
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {completion.isCompleted
            ? t("roadmapCompletedReopen")
            : nextNode
              ? nextNode.estimatedDuration
              : t("youCompletedRoadmap")}
        </p>
      </Card>
    </div>
  );
}

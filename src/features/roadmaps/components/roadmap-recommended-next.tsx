"use client";

import { ArrowRight, Compass } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Card } from "@/components/ui/card";
import type { RoadmapNodeVM } from "@mandaozi/business/roadmaps";

interface Props {
  node: RoadmapNodeVM | null;
  onSelect: (nodeId: string) => void;
  onOpen: (node: RoadmapNodeVM) => void;
}

export function RoadmapRecommendedNext({ node, onSelect, onOpen }: Props) {
  const t = useTranslation("dashboard");
  const canOpen = node ? node.status !== "locked" : false;
  const statusLabel = (status: RoadmapNodeVM["status"] | undefined) => {
    const s = status ?? "available";
    if (s === "completed") return t("completedLabel");
    if (s === "in-progress") return t("status_in_progress");
    if (s === "available") return t("status_available");
    if (s === "locked") return t("status_locked");
    if (s === "recommended") return t("status_recommended");
    if (s === "mastered") return t("status_mastered");
    if (s === "review_required") return t("status_review_required");
    return s;
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">
            <Compass size={14} /> {t("recommendedNextStep")}
          </div>
          <h2 className="mt-2 text-xl font-black">
            {node ? node.title : t("roadmapCompleted")}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {node ? node.description : t("roadmapCompletedDesc")}
          </p>
        </div>
      </div>

      {node && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--muted)]">
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5">
            {node.category}
          </span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5">
            {node.estimatedDuration}
          </span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5">
            {statusLabel(node.status)}
          </span>
        </div>
      )}

      {node?.resources?.length ? (
        <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            {t("learningResources")}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {node.resources.slice(0, 4).map((r) => (
              <span
                key={`${r.id}-${r.role}`}
                className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
              >
                {r.role}: {r.title}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {node && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelect(node.id)}
            className="btn-ghost !w-auto !min-h-[44px] px-4"
          >
            {t("viewNode")}
          </button>
          <button
            type="button"
            onClick={() => onOpen(node)}
            disabled={!canOpen}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[14px] bg-[var(--primary)] px-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("openLesson")}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </Card>
  );
}

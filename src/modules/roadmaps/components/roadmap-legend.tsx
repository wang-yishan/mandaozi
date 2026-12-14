"use client";

import {
  BookOpen,
  CheckCircle2,
  Lock,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useTranslation } from "@/i18n/hooks";

export function RoadmapLegend() {
  const t = useTranslation("dashboard");
  const items = [
    { label: t("legendCompleted"), icon: CheckCircle2, color: "var(--success)" },
    { label: t("legendMastered"), icon: Trophy, color: "var(--success)" },
    { label: t("legendInProgress"), icon: PlayCircle, color: "var(--primary)" },
    { label: t("legendAvailable"), icon: BookOpen, color: "var(--muted)" },
    { label: t("legendReviewRequired"), icon: RotateCcw, color: "var(--warning,#b45309)" },
    { label: t("legendLocked"), icon: Lock, color: "var(--muted)" },
    { label: t("legendRecommended"), icon: Sparkles, color: "var(--primary)" },
  ] as const;

  return (
    <section className="flex flex-wrap gap-2" aria-label={t("roadmapLegend")}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--muted)]"
          >
            <Icon size={14} style={{ color: item.color }} />
            <span>{item.label}</span>
          </div>
        );
      })}
    </section>
  );
}

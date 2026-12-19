"use client";

import { Check, Route } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { useLearnerStore } from "@/store/learner-store";
import type { RoadmapDef } from "@mandaozi/business/roadmaps";

interface Props {
  roadmap: RoadmapDef;
  className?: string;
  size?: "sm" | "md";
}

export function RoadmapPathSelectButton({
  roadmap,
  className = "",
  size = "md",
}: Props) {
  const t = useTranslation("dashboard");
  const selectedPathRoadmapId = useLearnerStore((s) => s.selectedPathRoadmapId);
  const setSelectedPathRoadmapId = useLearnerStore(
    (s) => s.setSelectedPathRoadmapId,
  );

  const isActive = selectedPathRoadmapId === roadmap.id;
  const hasOtherPath =
    selectedPathRoadmapId !== null && selectedPathRoadmapId !== roadmap.id;

  const label = isActive
    ? t("pathActive")
    : hasOtherPath
      ? t("changePath")
      : t("followThisRoadmap");

  const base =
    size === "sm" ? "min-h-[40px] px-3 text-sm" : "min-h-[44px] px-4 text-sm";

  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={() => setSelectedPathRoadmapId(isActive ? null : roadmap.id)}
      className={`inline-flex items-center justify-center gap-2 rounded-[14px] font-bold transition-colors ${
        isActive
          ? "border border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
          : "bg-[var(--primary)] text-white"
      } ${base} ${className}`}
      title={
        isActive
          ? t("unselectActivePath")
          : hasOtherPath
            ? t("switchActivePath", { title: roadmap.title })
            : t("setActivePath", { title: roadmap.title })
      }
    >
      {isActive ? <Check size={16} /> : <Route size={16} />}
      {label}
    </button>
  );
}

import type { RoadmapPreviewNode } from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";

export function buildRoadmapNodes(
  source: Pick<HomeDashboardSource, "completedLessons" | "lessonsCompleted">,
): RoadmapPreviewNode[] {
  const completedFoundation =
    source.completedLessons.length > 0 || source.lessonsCompleted > 0;

  return [
    {
      id: "pinyin-foundation",
      title: "Pinyin Foundation",
      status: completedFoundation ? "completed" : "current",
      progressPercent: completedFoundation ? 100 : 35,
      href: "/dashboard/roadmaps",
    },
    {
      id: "pronunciation-tones",
      title: "Pronunciation & Tones",
      status: completedFoundation ? "current" : "available",
      progressPercent: completedFoundation ? 60 : 0,
      href: "/dashboard/roadmaps",
    },
    {
      id: "hsk1-vocabulary",
      title: "HSK 1 Vocabulary",
      status: completedFoundation ? "available" : "locked",
      prerequisiteLabel: "Complete Pronunciation & Tones to unlock this stage.",
      href: "/dashboard/roadmaps",
    },
    {
      id: "basic-grammar",
      title: "Basic Grammar",
      status: "locked",
      prerequisiteLabel: "Complete HSK 1 Vocabulary to unlock this stage.",
      href: "/dashboard/roadmaps",
    },
  ];
}

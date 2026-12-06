import type { SkillMastery } from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function buildMastery(
  source: Pick<HomeDashboardSource, "accuracy" | "wordsMastered">,
): SkillMastery[] {
  const base = clampScore(source.accuracy);

  return [
    {
      id: "hanzi",
      label: "Hanzi Recognition",
      score: clampScore(base - 8 + Math.min(12, source.wordsMastered / 20)),
      lastAssessedAt: "Today",
      trend: "up",
      note: "Based on recent character review and recognition exercises.",
    },
    {
      id: "vocabulary",
      label: "Vocabulary",
      score: clampScore(base - 2 + Math.min(10, source.wordsMastered / 25)),
      lastAssessedAt: "Today",
      trend: "stable",
      note: "Reflects word recall across lessons and review sessions.",
    },
    {
      id: "pronunciation",
      label: "Pronunciation",
      score: clampScore(base - 14),
      lastAssessedAt: "Yesterday",
      trend: "up",
      recommended: true,
      note: "Tone accuracy needs focused practice before the next stage.",
      href: "/dashboard/practice/pinyin-zhuyin",
    },
    {
      id: "listening",
      label: "Listening",
      score: clampScore(base - 10),
      lastAssessedAt: "2 days ago",
      trend: "stable",
      note: "Comprehension is improving; short daily listening helps.",
    },
    {
      id: "grammar",
      label: "Grammar",
      score: clampScore(base - 18),
      lastAssessedAt: "3 days ago",
      trend: "down",
      recommended: true,
      note: "Sentence patterns need reinforcement through guided practice.",
    },
    {
      id: "reading",
      label: "Reading",
      score: clampScore(base - 6),
      lastAssessedAt: "Today",
      trend: "up",
      note: "Reading confidence is growing with familiar vocabulary.",
    },
  ];
}

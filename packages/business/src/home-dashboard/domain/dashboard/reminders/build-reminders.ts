import type { LearningReminder } from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";

export function buildReminders(
  source: Pick<HomeDashboardSource, "streakDays">,
): LearningReminder[] {
  return [
    {
      id: "review-due",
      title: "Review due",
      detail: "10 Hanzi are ready for spaced review.",
      href: "/dashboard/practice/flashcards",
      kind: "review",
    },
    {
      id: "tone-check",
      title: "Skill check",
      detail: "A short pronunciation assessment can update your mastery.",
      href: "/dashboard/practice/tone",
      kind: "assessment",
    },
    {
      id: "streak",
      title: "Keep your streak",
      detail: `You're on a ${source.streakDays}-day streak. Complete one mission today.`,
      href: "/dashboard/missions",
      kind: "streak",
    },
  ];
}

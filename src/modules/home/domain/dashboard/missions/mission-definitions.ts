import type { DailyMission } from "../../../types/dashboard";

export type MissionDefinition = Omit<DailyMission, "completed">;

export const DEFAULT_MISSION_DEFINITIONS: MissionDefinition[] = [
  {
    id: "learn-lesson",
    category: "learn",
    title: "Complete One Lesson",
    xpReward: 20,
    estimatedMinutes: 10,
    href: "/dashboard/world/greetings/lesson",
    reasonTag: "stage",
  },
  {
    id: "pronunciation-practice",
    category: "practice",
    title: "Practice Pronunciation",
    xpReward: 15,
    estimatedMinutes: 8,
    href: "/dashboard/practice/tone",
    reasonTag: "weak_skill",
  },
  {
    id: "hanzi-review",
    category: "review",
    title: "Review 10 Hanzi",
    xpReward: 15,
    estimatedMinutes: 6,
    href: "/dashboard/practice/flashcards",
    reasonTag: "review_due",
  },
  {
    id: "vocab-assessment",
    category: "assessment",
    title: "Complete Vocabulary Quiz",
    xpReward: 20,
    estimatedMinutes: 7,
    href: "/dashboard/practice/vocab-review",
    reasonTag: "history",
  },
];

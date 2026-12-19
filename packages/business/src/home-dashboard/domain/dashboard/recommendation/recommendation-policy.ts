import type {
  DashboardRecommendation,
  LearningRecommendationState,
} from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";

type RecommendationBase = Pick<
  DashboardRecommendation,
  | "id"
  | "lessonId"
  | "category"
  | "title"
  | "stageLabel"
  | "objective"
  | "estimatedMinutes"
  | "href"
>;

const DEFAULT_RECOMMENDATION_BASE: RecommendationBase = {
  id: "next-learning-step",
  lessonId: "tones-lesson-04",
  category: "Pronunciation Foundation",
  title: "Master Mandarin Tones",
  stageLabel: "Pronunciation Foundation · Lesson 04",
  objective:
    "Learn the four Mandarin tones and understand how pitch changes meaning.",
  estimatedMinutes: 10,
  href: "/dashboard/world/greetings/lesson",
};

const STATE_CONTENT: Record<
  LearningRecommendationState,
  Pick<
    DashboardRecommendation,
    "state" | "progressPercent" | "reason" | "ctaLabel"
  >
> = {
  new: {
    state: "new",
    progressPercent: 0,
    reason:
      "You’re starting fresh. This first lesson builds the tone foundation you’ll use in every conversation.",
    ctaLabel: "Start Your First Lesson",
  },
  continue: {
    state: "continue",
    progressPercent: 60,
    reason:
      "You have completed Pinyin initials. Now it is time to strengthen your tone recognition.",
    ctaLabel: "Continue Learning",
  },
  review: {
    state: "review",
    progressPercent: 45,
    reason:
      "Your recent activity shows a few concepts need reinforcement before moving forward.",
    ctaLabel: "Review Recommended",
  },
  weak: {
    state: "weak",
    progressPercent: 35,
    reason:
      "Recent assessment signals suggest tone recognition needs attention. A focused lesson will help most.",
    ctaLabel: "Improve Your Skills",
  },
  completed_stage: {
    state: "completed_stage",
    progressPercent: 100,
    reason:
      "You’ve completed this stage. The next stage introduces vocabulary you can use immediately.",
    ctaLabel: "Explore Next Stage",
  },
};

export function resolveRecommendationState(
  source: Pick<
    HomeDashboardSource,
    "lessonsCompleted" | "completedLessons" | "accuracy" | "tasksDone"
  >,
): LearningRecommendationState {
  if (source.lessonsCompleted <= 0 && source.completedLessons.length === 0) {
    return "new";
  }
  if (source.accuracy < 70) return "weak";
  if (source.tasksDone.length > 0 && source.tasksDone.length < 3) {
    return "review";
  }
  if (source.completedLessons.length > 0) return "continue";
  return "continue";
}

export function buildRecommendation(
  source: Pick<
    HomeDashboardSource,
    "lessonsCompleted" | "completedLessons" | "accuracy" | "tasksDone"
  >,
  base: RecommendationBase = DEFAULT_RECOMMENDATION_BASE,
): DashboardRecommendation {
  const state = resolveRecommendationState(source);
  return { ...base, ...STATE_CONTENT[state] };
}

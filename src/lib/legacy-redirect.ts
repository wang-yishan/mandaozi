import { CATALOG } from "@/features/catalog";

const PAGE_MAP: Record<string, string> = {
  public: "/dashboard",
  onboarding: "/onboarding",
  home: "/dashboard",
  "home-overview": "/dashboard",
  "home-missions": "/dashboard/missions",
  "home-stats": "/dashboard/stats",
  "home-streak": "/dashboard/streak",
  social: "/dashboard",
  pavilions: "/dashboard",
  "pavilion-detail": "/dashboard",
  discussions: "/dashboard",
  messages: "/dashboard",
  notifications: "/dashboard",
  events: "/dashboard",
  "social-profile": "/dashboard",
  moderation: "/dashboard",
  library: "/dashboard/dictionary/all",
  cultivation: "/dashboard/stats",
  world: "/dashboard/world",
  "world-explorer": "/dashboard/world",
  "world-categories": "/dashboard/world/categories",
  "world-progress": "/dashboard/world/progress",
  category: "/dashboard/world/greetings",
  lesson: "/dashboard/world/greetings/lesson",
  complete: "/dashboard/world/greetings/lesson/complete",
  practice: "/dashboard/practice",
  "practice-flashcards": "/dashboard/practice/flashcards",
  "practice-tone": "/dashboard/practice/tone",
  "practice-vocab-review": "/dashboard/practice/vocab-review",
  "practice-listening": "/dashboard/practice/listening",
  "practice-daily-challenge": "/dashboard/practice/daily-challenge",
  "practice-weak-topics": "/dashboard/practice/weak-topics",
  dictionary: "/dashboard/dictionary/all",
  "dictionary-all": "/dashboard/dictionary/all",
  "dictionary-hsk1": "/dashboard/dictionary/hsk1",
  "dictionary-hsk2": "/dashboard/dictionary/hsk2",
  "dictionary-favorites": "/dashboard/dictionary/favorites",
  profile: "/profile/overview",
  "profile-overview": "/profile/overview",
  "profile-achievements": "/profile/achievements",
  "profile-preferences": "/profile/preferences",
  "profile-account": "/profile/account",
  "feature-detail": "/dashboard",
};

const CATALOG_IDS = new Set(CATALOG.map((c) => c.id));

export function legacyPageToHref(page: string | undefined): string {
  if (!page) return "/dashboard";
  if (PAGE_MAP[page]) return PAGE_MAP[page];
  if (CATALOG_IDS.has(page as never)) return `/features/${page}`;
  if (page.startsWith("p3-")) return `/features/${page}`;
  return "/dashboard";
}

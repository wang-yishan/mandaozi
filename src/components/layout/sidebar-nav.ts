import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CircleUser,
  ClipboardCheck,
  Dumbbell,
  Globe,
  GraduationCap,
  Home,
  Map as MapIcon,
  Settings,
  SlidersHorizontal,
  Trophy,
  User,
  UserRound,
  Users,
} from "lucide-react";

export interface SidebarChildNavItem {
  id: string;
  label: string;
  href: string;
  icon?: LucideIcon;
  children?: SidebarChildNavItem[];
}

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  children: SidebarChildNavItem[];
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  {
    id: "home",
    label: "Dashboard",
    icon: Home,
    href: "/dashboard",
    children: [
      { id: "home-overview", label: "Overview", href: "/dashboard" },
      {
        id: "home-missions",
        label: "Daily Missions",
        href: "/dashboard/missions",
      },
      { id: "home-stats", label: "Learning Stats", href: "/dashboard/stats" },
      { id: "home-streak", label: "Streak History", href: "/dashboard/streak" },
    ],
  },
  {
    id: "world",
    label: "World",
    icon: Globe,
    href: "/dashboard/world",
    children: [
      {
        id: "world-explorer",
        label: "World Explorer",
        href: "/dashboard/world",
      },
      {
        id: "world-progress",
        label: "World Progress",
        href: "/dashboard/world/progress",
      },
      { id: "world-dao", label: "Dao", href: "/dashboard/world/dao" },
    ],
  },
  {
    id: "community",
    label: "Community",
    icon: Users,
    href: "/dashboard/community",
    children: [
      {
        id: "communityExplore",
        label: "Explore",
        href: "/dashboard/community",
      },
      {
        id: "communityCreate",
        label: "Create Community",
        href: "/community/new",
      },
    ],
  },
  {
    id: "roadmaps",
    label: "Roadmaps",
    icon: MapIcon,
    href: "/dashboard/roadmaps",
    children: [
      {
        id: "roadmaps-overview",
        label: "Overview",
        href: "/dashboard/roadmaps",
      },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: Dumbbell,
    href: "/dashboard/practice",
    children: [
      {
        id: "practice-flashcards",
        label: "Flashcards",
        href: "/dashboard/practice/flashcards",
      },
      {
        id: "practice-pinyin-zhuyin",
        label: "Pinyin & Zhuyin",
        href: "/dashboard/practice/pinyin-zhuyin",
      },
      {
        id: "practice-tone",
        label: "Tone Recognition",
        href: "/dashboard/practice/tone",
      },
      {
        id: "practice-vocab-review",
        label: "Vocab Review",
        href: "/dashboard/practice/vocab-review",
      },
      {
        id: "practice-listening",
        label: "Listening",
        href: "/dashboard/practice/listening",
      },
      {
        id: "practice-daily-challenge",
        label: "Daily Challenge",
        href: "/dashboard/practice/daily-challenge",
      },
      {
        id: "practice-weak-topics",
        label: "Weak Topics",
        href: "/dashboard/practice/weak-topics",
      },
    ],
  },
  {
    id: "mastery",
    label: "Mastery",
    icon: GraduationCap,
    href: "/dashboard/mastery",
    children: [
      { id: "mastery-overview", label: "Overview", href: "/dashboard/mastery" },
    ],
  },
  {
    id: "prep-test-mastery",
    label: "Prep Test Mastery",
    icon: ClipboardCheck,
    href: "/dashboard/prep-test-mastery",
    children: [
      {
        id: "prep-test-mastery-overview",
        label: "Overview",
        href: "/dashboard/prep-test-mastery",
      },
      {
        id: "prep-test-mastery-hsk",
        label: "HSK",
        href: "/dashboard/prep-test-mastery/hsk",
      },
    ],
  },
  {
    id: "player-avatar",
    label: "Player Avatar",
    icon: CircleUser,
    href: "/dashboard/player-avatar",
    children: [],
  },
  {
    id: "dictionary",
    label: "Dictionary",
    icon: BookOpen,
    href: "/dashboard/dictionary",
    children: [
      {
        id: "dictionary-all",
        label: "All Words",
        href: "/dashboard/dictionary/all",
      },
      {
        id: "dictionary-hsk1",
        label: "HSK 1",
        href: "/dashboard/dictionary/hsk1",
      },
      {
        id: "dictionary-hsk2",
        label: "HSK 2",
        href: "/dashboard/dictionary/hsk2",
      },
      {
        id: "dictionary-favorites",
        label: "Favorites",
        href: "/dashboard/dictionary/favorites",
      },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    icon: User,
    href: "/profile",
    children: [
      {
        id: "profile-overview",
        label: "Profile Overview",
        href: "/profile/overview",
        icon: UserRound,
      },
      {
        id: "profile-achievements",
        label: "Achievements",
        href: "/profile/achievements",
        icon: Trophy,
      },
      {
        id: "profile-preferences",
        label: "Learning Preferences",
        href: "/profile/preferences",
        icon: SlidersHorizontal,
      },
      {
        id: "profile-account",
        label: "Account & Settings",
        href: "/profile/account",
        icon: Settings,
      },
    ],
  },
];

export const SIDEBAR_PARENTS = SIDEBAR_NAV.map((item) => item.id);

function normalize(pathname: string): string {
  if (!pathname) return "/";
  const p = pathname.split("?")[0];
  return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p;
}

function matchesHref(pathname: string, href: string): boolean {
  const p = normalize(pathname);
  const h = normalize(href);
  return p === h || p.startsWith(`${h}/`);
}

function flattenChildren(items: SidebarChildNavItem[]): SidebarChildNavItem[] {
  return items.flatMap((item) => [
    item,
    ...flattenChildren(item.children ?? []),
  ]);
}

export function getSidebarParent(pathname: string): SidebarNavItem | undefined {
  const p = normalize(pathname);
  if (
    p.startsWith("/dashboard/world") ||
    p === "/world" ||
    p.startsWith("/world/")
  )
    return SIDEBAR_NAV.find((item) => item.id === "world");
  return SIDEBAR_NAV.find(
    (item) =>
      p === item.href ||
      p.startsWith(`${item.href}/`) ||
      flattenChildren(item.children).some((child) =>
        matchesHref(p, child.href),
      ),
  );
}

export function getSidebarChildLabel(pathname: string): string | undefined {
  const p = normalize(pathname);
  for (const parent of SIDEBAR_NAV) {
    const child = flattenChildren(parent.children).find(
      (item) => normalize(item.href) === p,
    );
    if (child) return child.label;
  }
  return undefined;
}

export function isSidebarChildActive(pathname: string, href: string): boolean {
  const p = normalize(pathname);
  const h = normalize(href);
  return p === h;
}

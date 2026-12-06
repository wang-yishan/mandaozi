import type { CultivationProfile } from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";

export interface ProfileDefaults {
  name: string;
  greetingName: string;
  avatarLabel: string;
  rank: string;
  diamonds: number;
  notificationCount: number;
  nextLevelExp: number;
}

const DEFAULT_PROFILE: ProfileDefaults = {
  name: "Ikhsan",
  greetingName: "Cultivator",
  avatarLabel: "I",
  rank: "Qi Refining",
  diamonds: 35,
  notificationCount: 3,
  nextLevelExp: 1000,
};

export function buildProfile(
  source: Pick<HomeDashboardSource, "xp" | "streakDays">,
  defaults: ProfileDefaults = DEFAULT_PROFILE,
): CultivationProfile {
  const nextLevelExp = defaults.nextLevelExp;
  const currentExp = source.xp % nextLevelExp;
  const level = Math.max(1, Math.floor(source.xp / nextLevelExp) + 1);

  return {
    name: defaults.name,
    greetingName: defaults.greetingName,
    avatarLabel: defaults.avatarLabel,
    rank: defaults.rank,
    level,
    currentExp,
    nextLevelExp,
    streakDays: source.streakDays,
    diamonds: defaults.diamonds,
    notificationCount: defaults.notificationCount,
  };
}

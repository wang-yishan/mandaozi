import type { DailyMission } from "../../../types/dashboard";

export type MissionCompletionOverrides = Readonly<Record<string, boolean>>;

/** Applies UI/session completion overrides over derived missions (pure). */
export function applyMissionCompletionOverrides(
  items: readonly DailyMission[],
  overrides: MissionCompletionOverrides,
): DailyMission[] {
  return items.map((mission) => ({
    ...mission,
    completed: overrides[mission.id] ?? mission.completed,
  }));
}

export function countCompletedMissions(items: readonly DailyMission[]): number {
  let count = 0;
  for (const mission of items) {
    if (mission.completed) count += 1;
  }
  return count;
}

/** Returns next overrides map after toggling one mission (pure). */
export function toggleMissionOverride(
  items: readonly DailyMission[],
  overrides: MissionCompletionOverrides,
  missionId: string,
): MissionCompletionOverrides {
  const current =
    overrides[missionId] ??
    items.find((mission) => mission.id === missionId)?.completed ??
    false;
  return { ...overrides, [missionId]: !current };
}

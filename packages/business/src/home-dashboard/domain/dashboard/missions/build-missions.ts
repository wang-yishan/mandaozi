import type { DailyMission } from "../../../types/dashboard";
import type { HomeDashboardSource } from "../dashboard-source";
import {
  DEFAULT_MISSION_DEFINITIONS,
  type MissionDefinition,
} from "./mission-definitions";

export function buildMissions(
  source: Pick<HomeDashboardSource, "tasksDone">,
  definitions: MissionDefinition[] = DEFAULT_MISSION_DEFINITIONS,
): DailyMission[] {
  const completedIds = new Set(source.tasksDone);

  return definitions.map((mission, index) => {
    const fallbackCompleted = index < Math.min(source.tasksDone.length, 2);
    return {
      ...mission,
      completed: completedIds.has(mission.id) || fallbackCompleted,
    };
  });
}

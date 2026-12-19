"use client";

import { useMemo, useState } from "react";
import {
  applyMissionCompletionOverrides,
  countCompletedMissions,
  toggleMissionOverride,
  type DailyMission,
  type MissionCompletionOverrides,
} from "@mandaozi/business/home-dashboard";

interface UseMissionProgressResult {
  missions: DailyMission[];
  completed: number;
  total: number;
  toggleMission: (missionId: string) => void;
}

/**
 * Web adapter: holds local UI override state while delegating mission rules to
 * platform-neutral business functions.
 */
export function useMissionProgress(
  items: DailyMission[],
): UseMissionProgressResult {
  const [missionOverrides, setMissionOverrides] =
    useState<MissionCompletionOverrides>({});

  const missions = useMemo(
    () => applyMissionCompletionOverrides(items, missionOverrides),
    [items, missionOverrides],
  );

  const completed = useMemo(() => countCompletedMissions(missions), [missions]);

  const toggleMission = (missionId: string) => {
    setMissionOverrides((prev) => toggleMissionOverride(items, prev, missionId));
  };

  return {
    missions,
    completed,
    total: missions.length,
    toggleMission,
  };
}

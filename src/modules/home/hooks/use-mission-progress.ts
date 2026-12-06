"use client";

import { useMemo, useState } from "react";
import type { DailyMission } from "../types/dashboard";

interface UseMissionProgressResult {
  missions: DailyMission[];
  completed: number;
  total: number;
  toggleMission: (missionId: string) => void;
}

export function useMissionProgress(
  items: DailyMission[],
): UseMissionProgressResult {
  const [missionOverrides, setMissionOverrides] = useState<
    Record<string, boolean>
  >({});

  const missions = useMemo(
    () =>
      items.map((mission) => ({
        ...mission,
        completed: missionOverrides[mission.id] ?? mission.completed,
      })),
    [items, missionOverrides],
  );

  const completed = missions.filter((mission) => mission.completed).length;

  const toggleMission = (missionId: string) => {
    setMissionOverrides((prev) => {
      const current =
        prev[missionId] ??
        items.find((mission) => mission.id === missionId)?.completed ??
        false;
      return { ...prev, [missionId]: !current };
    });
  };

  return {
    missions,
    completed,
    total: missions.length,
    toggleMission,
  };
}

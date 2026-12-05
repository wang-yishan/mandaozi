"use client";

import { useMemo } from "react";
import { useLearnerStore } from "@/store/learner-store";
import { getHomeDashboardData } from "../lib/dashboard-data";

export function useHomeDashboard() {
  const xp = useLearnerStore((s) => s.xp);
  const streakDays = useLearnerStore((s) => s.streakDays);
  const accuracy = useLearnerStore((s) => s.accuracy);
  const wordsMastered = useLearnerStore((s) => s.wordsMastered);
  const lessonsCompleted = useLearnerStore((s) => s.lessonsCompleted);
  const tasksDone = useLearnerStore((s) => s.tasksDone);
  const completedLessons = useLearnerStore((s) => s.completedLessons);
  const level = useLearnerStore((s) => s.level);
  const goal = useLearnerStore((s) => s.goal);

  return useMemo(
    () =>
      getHomeDashboardData({
        xp,
        streakDays,
        accuracy,
        wordsMastered,
        lessonsCompleted,
        tasksDone,
        completedLessons,
        level,
        goal,
      }),
    [
      xp,
      streakDays,
      accuracy,
      wordsMastered,
      lessonsCompleted,
      tasksDone,
      completedLessons,
      level,
      goal,
    ],
  );
}

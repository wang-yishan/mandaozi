"use client";

import { useEffect, useRef } from "react";
import { useLearnerStore } from "@/store/learner-store";

export function SaveFeedbackBinder() {
  const markSaving = useLearnerStore((s) => s.markSaving);
  const markSaved = useLearnerStore((s) => s.markSaved);
  const hydrated = useRef(false);
  useEffect(() => {
    // Skip initial hydration-triggered persist writes.
    const t = setTimeout(() => {
      hydrated.current = true;
    }, 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = useLearnerStore.subscribe((state, prev) => {
      if (!hydrated.current) return;
      const keys: (keyof typeof state)[] = [
        "xp",
        "wordsMastered",
        "lessonsCompleted",
        "streakDays",
        "accuracy",
        "favorites",
        "tasksDone",
        "claimedDailyReward",
        "completedLessons",
        "goal",
        "level",
        "dailyGoal",
        "reminders",
        "sound",
        "language",
        "onboardingDone",
      ];
      const changed = keys.some((k) => state[k] !== prev[k]);
      if (!changed) return;
      markSaving();
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => markSaved(), 450);
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [markSaving, markSaved]);
  return null;
}

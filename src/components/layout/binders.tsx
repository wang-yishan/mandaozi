"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { useLearnerStore } from "@/store/learner-store";

export function ThemeBinder() {
  const themeMode = useLearnerStore((s) => s.themeMode);
  const { setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    setTheme(themeMode);
  }, [themeMode, setTheme]);

  useEffect(() => {
    const dark = resolvedTheme === "dark";
    const el = document.querySelector(".app-theme");
    if (el instanceof HTMLElement) el.dataset.theme = dark ? "dark" : "light";
  }, [resolvedTheme]);

  return null;
}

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
        "themeMode",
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

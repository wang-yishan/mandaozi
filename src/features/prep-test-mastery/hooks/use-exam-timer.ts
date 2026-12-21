"use client";

import { useEffect } from "react";
import type { ExamState } from "../lib/exam";

/**
 * Ticks the exam every second while it is running.
 * The actual time transition lives in lib/exam.ts (pure), this hook just schedules it.
 */
export function useExamTimer(
  state: ExamState,
  dispatchTick: () => void,
): void {
  useEffect(() => {
    if (state.status !== "running") return;
    const id = window.setInterval(() => {
      dispatchTick();
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.status, dispatchTick]);
}

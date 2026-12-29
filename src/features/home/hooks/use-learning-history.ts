"use client";

import {
  buildLearningDayRecord,
  isLearningDay,
  type LearningDay,
  parseDateKey,
  seedDemoLearningHistory,
} from "@mandaozi/business/home-dashboard";
import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "mandaozi-learning-history-v2";
const MAX_STORED_DAYS = 366;

export type LearningHistoryError = "load" | "save" | null;

interface UseLearningHistoryInput {
  targetXp: number;
  streakDays: number;
  todayKey: string;
  todayXp: number;
  completedMissionIds: string[];
}

function readStoredHistory(): Record<string, LearningDay> | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) return null;

  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Invalid learning history payload");
  }

  const history: Record<string, LearningDay> = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (!isLearningDay(value) || value.date !== key) continue;
    history[key] = value;
  }
  return history;
}

function writeStoredHistory(history: Record<string, LearningDay>): void {
  if (typeof window === "undefined") return;
  const keys = Object.keys(history).sort();
  const trimmed = keys.slice(-MAX_STORED_DAYS);
  const payload: Record<string, LearningDay> = {};
  for (const key of trimmed) payload[key] = history[key];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/**
 * Web adapter for the learning history calendar. Persistence lives in a
 * dedicated storage port so the calendar rules stay platform-independent.
 */
export function useLearningHistory({
  targetXp,
  streakDays,
  todayKey,
  todayXp,
  completedMissionIds,
}: UseLearningHistoryInput) {
  const { year, month } = parseDateKey(todayKey);
  const [history, setHistory] = useState<Record<string, LearningDay>>({});
  const [monthCursor, setMonthCursor] = useState({ year, month });
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LearningHistoryError>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const historyRef = useRef<Record<string, LearningDay>>({});
  const seedParamsRef = useRef({ todayKey, streakDays, targetXp });
  seedParamsRef.current = { todayKey, streakDays, targetXp };

  useEffect(() => {
    // reloadKey triggers a fresh read after a load/save error.
    void reloadKey;
    let cancelled = false;
    setLoading(true);
    setError(null);
    try {
      const stored = readStoredHistory();
      const initial =
        stored ??
        seedDemoLearningHistory({
          todayKey: seedParamsRef.current.todayKey,
          targetXp: seedParamsRef.current.targetXp,
        });
      if (!stored) writeStoredHistory(initial);
      if (cancelled) return;
      historyRef.current = initial;
      setHistory(initial);
      setHydrated(true);
    } catch {
      if (cancelled) return;
      setError("load");
      setHydrated(false);
    } finally {
      if (!cancelled) setLoading(false);
    }
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const missionSignature = `${todayXp}|${targetXp}|${completedMissionIds.join(",")}`;
  const lastSyncedRef = useRef("");

  useEffect(() => {
    if (!hydrated || error) return;
    if (lastSyncedRef.current === missionSignature) return;
    const firstSync = lastSyncedRef.current === "";
    lastSyncedRef.current = missionSignature;

    const record = buildLearningDayRecord({
      date: todayKey,
      xp: todayXp,
      targetXp,
      missions: completedMissionIds,
    });
    const existing = historyRef.current[todayKey];
    // Keep demo-seeded "today" visible until the user actually records progress.
    if (firstSync && existing && record.xp === 0 && existing.xp > 0) {
      return;
    }

    const next = { ...historyRef.current, [todayKey]: record };
    try {
      writeStoredHistory(next);
    } catch {
      setError("save");
      return;
    }
    historyRef.current = next;
    setError(null);
    setHistory(next);
  }, [
    hydrated,
    error,
    missionSignature,
    todayKey,
    todayXp,
    targetXp,
    completedMissionIds,
  ]);

  const changeMonth = useCallback(
    (year: number, month: number) => {
      setMonthCursor({ year, month });
      const today = parseDateKey(todayKey);
      setSelectedDate(
        year === today.year && month === today.month
          ? todayKey
          : `${year}-${String(month + 1).padStart(2, "0")}-01`,
      );
    },
    [todayKey],
  );

  const retry = useCallback(() => {
    lastSyncedRef.current = "";
    setReloadKey((key) => key + 1);
  }, []);

  return {
    year: monthCursor.year,
    month: monthCursor.month,
    history,
    selectedDate,
    onSelectDate: setSelectedDate,
    onMonthChange: changeMonth,
    todayKey,
    targetXp,
    loading,
    error,
    onRetry: retry,
  };
}

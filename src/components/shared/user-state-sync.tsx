"use client";

import { useEffect, useRef } from "react";
import {
  loadUserStateAction,
  migrateLocalStorageStateAction,
  saveLearnerStateAction,
  savePhonicsStateAction,
} from "@/app/actions/user-state";
import type {
  LearnerPersistedState,
  PhonicsPersistedState,
} from "@/db/repositories/user-state.repo";
import { usePhonicsStore } from "@/features/practice/pinyin-zhuyin/state/store";
import {
  selectLearnerPersistedState,
  useLearnerStore,
} from "@/store/learner-store";

function getLearnerSnapshot(): LearnerPersistedState {
  const state = selectLearnerPersistedState(useLearnerStore.getState());
  return {
    ...state,
    // Theme is owned by next-themes (src/themes). Kept for DB/schema compat.
    themeMode: "light",
  };
}

function getPhonicsSnapshot(): PhonicsPersistedState {
  const s = usePhonicsStore.getState();
  return {
    displayMode: s.displayMode,
    selectedAccent: s.selectedAccent,
    playbackRate: s.playbackRate,
    lessonProgress: s.lessonProgress,
    symbolProgress: s.symbolProgress,
    incorrectAnswers: s.incorrectAnswers,
    totalXp: s.totalXp,
  };
}

const LEGACY_LEARNER_STORAGE_KEY = "madara-modular-v1";

function readLocalLearner(): LearnerPersistedState | null {
  try {
    const raw =
      localStorage.getItem("mandaozi-learner-v1") ??
      localStorage.getItem(LEGACY_LEARNER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const state = parsed?.state ?? parsed;
    if (!state || typeof state !== "object") return null;
    return {
      xp: state.xp ?? 0,
      wordsMastered: state.wordsMastered ?? 0,
      lessonsCompleted: state.lessonsCompleted ?? 0,
      streakDays: state.streakDays ?? 0,
      accuracy: state.accuracy ?? 0,
      favorites: Array.isArray(state.favorites) ? state.favorites : [],
      tasksDone: Array.isArray(state.tasksDone) ? state.tasksDone : [],
      claimedDailyReward: Boolean(state.claimedDailyReward),
      completedLessons: Array.isArray(state.completedLessons)
        ? state.completedLessons
        : [],
      themeMode: state.themeMode ?? "light",
      goal: state.goal ?? "Conversation",
      level: state.level ?? "Beginner · HSK 1–2",
      dailyGoal: state.dailyGoal ?? 10,
      reminders: state.reminders ?? true,
      sound: state.sound ?? true,
      language: state.language ?? "Indonesian / English",
      onboardingDone: Boolean(state.onboardingDone),
      intensiveEnrolled: Boolean(state.intensiveEnrolled),
      sidebarCollapsed: Boolean(state.sidebarCollapsed),
      moreMenuLayout: state.moreMenuLayout ?? "grid-2",
      roadmapProgressById:
        state.roadmapProgressById &&
        typeof state.roadmapProgressById === "object"
          ? state.roadmapProgressById
          : {},
      selectedPathRoadmapId:
        typeof state.selectedPathRoadmapId === "string"
          ? state.selectedPathRoadmapId
          : null,
      roadmapChoiceById:
        state.roadmapChoiceById && typeof state.roadmapChoiceById === "object"
          ? state.roadmapChoiceById
          : {},
    };
  } catch {
    return null;
  }
}

function readLocalPhonics(): PhonicsPersistedState | null {
  try {
    const raw = localStorage.getItem("mandaozi-phonics-v1");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const state = parsed?.state ?? parsed;
    if (!state || typeof state !== "object") return null;
    return {
      displayMode: state.displayMode ?? "both",
      selectedAccent: state.selectedAccent ?? "putonghua",
      playbackRate: state.playbackRate ?? 1,
      lessonProgress:
        state.lessonProgress && typeof state.lessonProgress === "object"
          ? state.lessonProgress
          : {},
      symbolProgress:
        state.symbolProgress && typeof state.symbolProgress === "object"
          ? state.symbolProgress
          : {},
      incorrectAnswers: Array.isArray(state.incorrectAnswers)
        ? state.incorrectAnswers
        : [],
      totalXp: state.totalXp ?? 0,
    };
  } catch {
    return null;
  }
}

export function UserStateSync() {
  const hydratingRef = useRef(true);
  const learnerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phonicsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const pathname =
      typeof window !== "undefined" ? window.location.pathname : "";
    const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

    // Admin shell uses a separate admin-cookie auth flow (no regular user session).
    // Skip user-state sync/redirect logic on admin routes.
    if (isAdminPath) {
      hydratingRef.current = false;
      return;
    }

    (async () => {
      try {
        if (!useLearnerStore.persist.hasHydrated()) {
          await new Promise<void>((resolve) => {
            const unsub = useLearnerStore.persist.onFinishHydration(() => {
              unsub();
              resolve();
            });
          });
        }
        if (cancelled) return;

        const loaded = await loadUserStateAction();
        if (cancelled) return;

        if (!loaded.ok) {
          if (loaded.error === "UNAUTHORIZED") {
            // Not logged in as regular user; don't spam errors, just stop syncing.
            if (typeof window !== "undefined") {
              // Avoid redirect loop on login page
              if (!window.location.pathname.startsWith("/login")) {
                window.location.href = "/login";
              }
            }
          } else {
            console.error("UserStateSync load failed", loaded);
          }
          hydratingRef.current = false;
          return;
        }

        if (!loaded.hasState) {
          const localLearner = readLocalLearner();
          const localPhonics = readLocalPhonics();
          if (localLearner || localPhonics) {
            await migrateLocalStorageStateAction({
              learner: localLearner,
              phonics: localPhonics,
            });
            if (cancelled) return;
            // After migration, keep current local store values (already loaded from localStorage)
            hydratingRef.current = false;
            return;
          }
          // No DB state, no local state: persist current defaults to DB
          await saveLearnerStateAction(getLearnerSnapshot());
          await savePhonicsStateAction(getPhonicsSnapshot());
          if (cancelled) return;
          hydratingRef.current = false;
          return;
        }

        // Hydrate from DB (DB is canonical)
        if (loaded.learner) {
          const local = useLearnerStore.getState();
          // themeMode is legacy (theme is owned by next-themes). Strip before store hydration.
          const { themeMode: _legacyThemeMode, ...learnerFromDb } =
            loaded.learner;
          const mergedLearner = {
            ...learnerFromDb,
            // Preserve monotonic onboarding completion if it happened during hydration.
            onboardingDone:
              loaded.learner.onboardingDone || local.onboardingDone,
          };
          useLearnerStore.setState(mergedLearner);
          if (mergedLearner.onboardingDone && !loaded.learner.onboardingDone) {
            void saveLearnerStateAction(getLearnerSnapshot()).catch((err) =>
              console.error("Failed to persist onboarding completion", err),
            );
          }
        } else {
          await saveLearnerStateAction(getLearnerSnapshot());
        }
        if (loaded.phonics) {
          usePhonicsStore.setState(loaded.phonics);
        } else {
          await savePhonicsStateAction(getPhonicsSnapshot());
        }
      } catch (err) {
        console.error("UserStateSync hydration failed", err);
      } finally {
        if (!cancelled) hydratingRef.current = false;
      }
    })();

    const unsubLearner = useLearnerStore.subscribe(() => {
      if (hydratingRef.current) return;
      if (learnerTimer.current) clearTimeout(learnerTimer.current);
      learnerTimer.current = setTimeout(() => {
        void saveLearnerStateAction(getLearnerSnapshot()).catch((err) =>
          console.error("Failed to save learner state", err),
        );
      }, 500);
    });

    const unsubPhonics = usePhonicsStore.subscribe(() => {
      if (hydratingRef.current) return;
      if (phonicsTimer.current) clearTimeout(phonicsTimer.current);
      phonicsTimer.current = setTimeout(() => {
        void savePhonicsStateAction(getPhonicsSnapshot()).catch((err) =>
          console.error("Failed to save phonics state", err),
        );
      }, 500);
    });

    return () => {
      cancelled = true;
      unsubLearner();
      unsubPhonics();
      if (learnerTimer.current) clearTimeout(learnerTimer.current);
      if (phonicsTimer.current) clearTimeout(phonicsTimer.current);
    };
  }, []);

  return null;
}

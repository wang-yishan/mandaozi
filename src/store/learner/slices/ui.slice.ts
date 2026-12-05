import type { StateCreator } from "zustand";
import type { LearnerState, PracticeUiActions, ToastVariant } from "../types";

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function getToastDuration(
  variant: ToastVariant,
  durationMs?: number,
): number {
  if (typeof durationMs === "number") return durationMs;
  if (variant === "loading") return 0;
  if (variant === "error") return 3600;
  return 2600;
}

export const createUiSlice: StateCreator<
  LearnerState,
  [],
  [],
  PracticeUiActions
> = (set) => ({
  setPracticeTab: (practiceTab) => set({ practiceTab }),
  setDictionaryQuery: (dictionaryQuery) => set({ dictionaryQuery }),
  setDictionaryFilter: (dictionaryFilter) => set({ dictionaryFilter }),

  setEnrollmentModalOpen: (enrollmentModalOpen) => set({ enrollmentModalOpen }),
  setEnrollmentDetailOpen: (enrollmentDetailOpen) =>
    set({ enrollmentDetailOpen }),
  setIntensiveEnrolled: (intensiveEnrolled) => set({ intensiveEnrolled }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleSidebarGroup: (id) =>
    set((state) => ({
      sidebarExpanded: {
        ...state.sidebarExpanded,
        [id]: !state.sidebarExpanded[id],
      },
    })),
  setSidebarGroupExpanded: (id, expanded) =>
    set((state) => ({
      sidebarExpanded: { ...state.sidebarExpanded, [id]: expanded },
    })),
  setMoreMenuLayout: (moreMenuLayout) => set({ moreMenuLayout }),

  showToast: (msg, variant = "default", durationMs) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { message: msg, variant } });
    const duration = getToastDuration(variant, durationMs);
    if (duration > 0) {
      toastTimer = setTimeout(() => set({ toast: null }), duration);
    }
  },
  clearToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: null });
  },

  markSaving: () => {
    if (saveTimer) clearTimeout(saveTimer);
    set({ saveStatus: "saving" });
  },
  markSaved: () => {
    if (saveTimer) clearTimeout(saveTimer);
    set({ saveStatus: "saved" });
    saveTimer = setTimeout(() => set({ saveStatus: "idle" }), 1800);
  },
  markSaveError: () => {
    if (saveTimer) clearTimeout(saveTimer);
    set({ saveStatus: "error" });
    saveTimer = setTimeout(() => set({ saveStatus: "idle" }), 2200);
  },
});

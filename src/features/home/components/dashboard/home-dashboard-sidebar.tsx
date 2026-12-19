"use client";

import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "@/i18n/hooks";
import type {
  CultivationProfile,
  DailyMission,
  LearningReminder,
} from "@mandaozi/business/home-dashboard";
import { CultivationProfileCard } from "./cultivation-profile-card";
import { DailyMissionsPanel } from "./daily-missions-panel";
import { LearningRemindersCard } from "./learning-reminders-card";

interface HomeDashboardSidebarProps {
  profile: CultivationProfile;
  missions: DailyMission[];
  completed: number;
  total: number;
  reminders: LearningReminder[];
  open: boolean;
  onToggleMission: (missionId: string) => void;
  onExitComplete: () => void;
}

export function HomeDashboardSidebar({
  profile,
  missions,
  completed,
  total,
  reminders,
  open,
  onToggleMission,
  onExitComplete,
}: HomeDashboardSidebarProps) {
  const t = useTranslation("dashboard");
  return (
    <AnimatePresence initial={false} onExitComplete={onExitComplete}>
      {open ? (
        <motion.aside
          id="dashboard-sidebar"
          className="hidden min-w-0 space-y-6 lg:block"
          aria-label={t("dashboardSidebar")}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <CultivationProfileCard profile={profile} />
          <DailyMissionsPanel
            completed={completed}
            total={total}
            missions={missions}
            onToggleMission={onToggleMission}
          />
          <LearningRemindersCard reminders={reminders} />
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

interface SidebarToggleButtonProps {
  open: boolean;
  onClick: () => void;
}

export function HomeDashboardSidebarToggle({
  open,
  onClick,
}: SidebarToggleButtonProps) {
  const t = useTranslation("dashboard");
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed top-[calc(64px+16px+var(--safe-area-inset-top))] right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] shadow-[var(--shadow-card)] transition hover:text-[var(--primary)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] lg:inline-flex"
      aria-label={open ? t("hideDashboardSidebar") : t("showDashboardSidebar")}
      aria-expanded={open}
      aria-controls={open ? "dashboard-sidebar" : undefined}
      title={open ? t("hideSidebar") : t("showSidebar")}
    >
      {open ? (
        <PanelRightClose size={20} aria-hidden="true" />
      ) : (
        <PanelRightOpen size={20} aria-hidden="true" />
      )}
    </button>
  );
}

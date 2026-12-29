"use client";

import { toDateKey } from "@mandaozi/business/home-dashboard";
import { useState } from "react";
import { useHomeDashboard } from "../../hooks/use-home-dashboard";
import { useLearningHistory } from "../../hooks/use-learning-history";
import { useMissionProgress } from "../../hooks/use-mission-progress";
import { ContinueLearningCard } from "./continue-learning-card";
import { DailyMissionsPanel } from "./daily-missions-panel";
import { DiscoverExploreSection } from "./discover-explore-section";
import { HomeDashboardHeader } from "./home-dashboard-header";
import {
  HomeDashboardSidebar,
  HomeDashboardSidebarToggle,
} from "./home-dashboard-sidebar";
import { LearningCalendar } from "./learning-calendar";
import { LearningMasteryOverview } from "./learning-mastery-overview";
import { ProgressSummaryStrip } from "./progress-summary-strip";
import { RoadmapPreview } from "./roadmap-preview";

export function HomeDashboard() {
  const data = useHomeDashboard();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarColumn, setSidebarColumn] = useState(true);
  const { missions, completed, total, toggleMission } = useMissionProgress(
    data.missions.items,
  );
  const today = new Date();
  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const targetXp = missions.reduce((sum, mission) => sum + mission.xpReward, 0);
  const completedMissions = missions.filter((mission) => mission.completed);
  const todayXp = completedMissions.reduce(
    (sum, mission) => sum + mission.xpReward,
    0,
  );
  const calendar = useLearningHistory({
    targetXp,
    streakDays: data.profile.streakDays,
    todayKey,
    todayXp,
    completedMissionIds: completedMissions.map((mission) => mission.id),
  });

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-2">
      <HomeDashboardHeader profile={data.profile} />

      <div
        className={`grid gap-6 ${
          sidebarColumn
            ? "lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)] xl:grid-cols-[minmax(0,1fr)_380px]"
            : ""
        }`}
      >
        <div className="min-w-0 space-y-4 lg:space-y-6">
          <ContinueLearningCard recommendation={data.recommendation} />

          <div className="lg:hidden">
            <DailyMissionsPanel
              completed={completed}
              total={total}
              missions={missions}
              onToggleMission={toggleMission}
              variant="compact"
            />
          </div>

          <div className="lg:hidden">
            <ProgressSummaryStrip
              roadmapTitle={data.roadmap.title}
              roadmapSummary={data.roadmap.summary}
              roadmapHref={data.roadmap.fullRoadmapHref}
              nodes={data.roadmap.nodes}
              skills={data.mastery}
              reminders={data.reminders}
            />
          </div>

          <div className="hidden lg:block">
            <RoadmapPreview
              title={data.roadmap.title}
              summary={data.roadmap.summary}
              nodes={data.roadmap.nodes}
              fullRoadmapHref={data.roadmap.fullRoadmapHref}
            />
          </div>

          <div className="hidden lg:block">
            <LearningMasteryOverview skills={data.mastery} />
          </div>

          <LearningCalendar {...calendar} />
        </div>

        <HomeDashboardSidebar
          profile={data.profile}
          missions={missions}
          completed={completed}
          total={total}
          reminders={data.reminders}
          open={sidebarOpen}
          onToggleMission={toggleMission}
          onExitComplete={() => setSidebarColumn(false)}
        />
      </div>

      <DiscoverExploreSection items={data.discover} />

      <HomeDashboardSidebarToggle
        open={sidebarOpen}
        onClick={() => {
          if (sidebarOpen) {
            setSidebarOpen(false);
          } else {
            setSidebarColumn(true);
            setSidebarOpen(true);
          }
        }}
      />
    </div>
  );
}

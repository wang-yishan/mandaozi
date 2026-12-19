"use client";

import { useState } from "react";
import { useHomeDashboard } from "../../hooks/use-home-dashboard";
import { useMissionProgress } from "../../hooks/use-mission-progress";
import { ContinueLearningCard } from "./continue-learning-card";
import { CultivationProfileCard } from "./cultivation-profile-card";
import { DailyMissionsPanel } from "./daily-missions-panel";
import { DiscoverExploreSection } from "./discover-explore-section";
import { HomeDashboardHeader } from "./home-dashboard-header";
import {
  HomeDashboardSidebar,
  HomeDashboardSidebarToggle,
} from "./home-dashboard-sidebar";
import { LearningMasteryOverview } from "./learning-mastery-overview";
import { LearningRemindersCard } from "./learning-reminders-card";
import { RoadmapPreview } from "./roadmap-preview";

export function HomeDashboard() {
  const data = useHomeDashboard();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarColumn, setSidebarColumn] = useState(true);
  const { missions, completed, total, toggleMission } = useMissionProgress(
    data.missions.items,
  );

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
        <div className="min-w-0 space-y-6">
          <div className="lg:hidden">
            <CultivationProfileCard profile={data.profile} compact />
          </div>

          <ContinueLearningCard recommendation={data.recommendation} />

          <div className="lg:hidden">
            <DailyMissionsPanel
              completed={completed}
              total={total}
              missions={missions}
              onToggleMission={toggleMission}
            />
          </div>

          <RoadmapPreview
            title={data.roadmap.title}
            summary={data.roadmap.summary}
            nodes={data.roadmap.nodes}
            fullRoadmapHref={data.roadmap.fullRoadmapHref}
          />

          <LearningMasteryOverview skills={data.mastery} />

          <div className="lg:hidden">
            <LearningRemindersCard reminders={data.reminders} />
          </div>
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

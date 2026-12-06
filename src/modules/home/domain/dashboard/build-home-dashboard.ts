import type { HomeDashboardData } from "../../types/dashboard";
import type { HomeDashboardSource } from "./dashboard-source";
import { buildDiscoverItems } from "./discover/discover-items";
import { buildMastery } from "./mastery/build-mastery";
import { buildMissions } from "./missions/build-missions";
import { buildProfile } from "./profile/build-profile";
import { buildRecommendation } from "./recommendation/recommendation-policy";
import { buildReminders } from "./reminders/build-reminders";
import { buildRoadmapNodes } from "./roadmap/build-roadmap";

export function buildHomeDashboard(
  source: HomeDashboardSource,
): HomeDashboardData {
  const recommendation = buildRecommendation(source);
  const missions = buildMissions(source);
  const completed = missions.filter((mission) => mission.completed).length;

  return {
    profile: buildProfile(source),
    recommendation,
    roadmap: {
      title: "Learning Roadmap",
      summary: "A compact view of your current Mandarin journey.",
      nodes: buildRoadmapNodes(source),
      fullRoadmapHref: "/dashboard/roadmaps",
    },
    missions: {
      completed,
      total: missions.length,
      items: missions,
    },
    mastery: buildMastery(source),
    discover: buildDiscoverItems(),
    reminders: buildReminders(source),
  };
}

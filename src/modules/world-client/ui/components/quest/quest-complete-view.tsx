"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { recordWorldEventAction } from "@/modules/world-client/composition/progress-actions";
import type { Quest } from "../../../types/quest";
import type { World } from "../../../types/world";
import { worldRoutes } from "../../../utils/routes";
import {
  applyWorldProgression,
  deriveWorldStatus,
  getNextWorld,
  isWorldAccessible,
} from "../../../utils/world-progression";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import { RewardChip } from "../shared/reward-chip";

export function QuestCompleteView({
  worldId,
  quest,
  locationQuests,
  allWorlds,
  previewMode = false,
}: {
  worldId: string;
  quest: Quest;
  locationQuests: Quest[];
  allWorlds: World[];
  previewMode?: boolean;
}) {
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const setQuestStatus = useWorldPrototypeProgress((s) => s.setQuestStatus);
  const setLocationStatus = useWorldPrototypeProgress(
    (s) => s.setLocationStatus,
  );
  const setWorldStatus = useWorldPrototypeProgress((s) => s.setWorldStatus);
  const addExp = useWorldPrototypeProgress((s) => s.addExp);
  const awardedRef = useRef(false);

  useEffect(() => {
    if (!hydrated || !quest || awardedRef.current) return;
    const already = progress.quests[quest.id] === "completed";
    if (already) return;
    awardedRef.current = true;
    setQuestStatus(quest.id, "completed");
    addExp(quest.reward.exp);
    if (!previewMode)
      void recordWorldEventAction({
        worldId: quest.worldId,
        locationId: quest.locationId,
        questId: quest.id,
        eventType: "quest_completed",
        exp: quest.reward.exp,
      });
    // Unlock next MAIN quests in same location (side quests do not gate progression)
    const siblings = locationQuests;
    const mainSiblings = siblings.filter((s) => s.type === "main");
    const nextMain = mainSiblings.find((s) => s.order > quest.order);
    if (
      nextMain &&
      (progress.quests[nextMain.id] ?? nextMain.status) === "locked"
    ) {
      setQuestStatus(nextMain.id, "available");
    }
    // Mark location completed when all MAIN quests are completed (side quests optional).
    const tracked = mainSiblings.length > 0 ? mainSiblings : siblings;
    const allDone = tracked.every(
      (s) =>
        s.id === quest.id ||
        (progress.quests[s.id] ?? s.status) === "completed",
    );
    if (allDone) setLocationStatus(quest.locationId, "completed");

    // Evaluate world completion / sequential world unlock (canonical chain).
    const nextProgress = useWorldPrototypeProgress.getState();
    applyWorldProgression(
      quest.worldId,
      nextProgress,
      { setWorldStatus },
      allWorlds,
    );
    const afterWorld = useWorldPrototypeProgress.getState();
    const world = allWorlds.find((w) => w.id === quest.worldId);
    if (world) {
      const status = deriveWorldStatus(world, afterWorld, allWorlds);
      if (status === "completed" && !previewMode) {
        void recordWorldEventAction({
          worldId: world.id,
          eventType: "world_completed",
          exp: 0,
        });
      }
    }
  }, [
    hydrated,
    quest,
    progress,
    setQuestStatus,
    addExp,
    setLocationStatus,
    setWorldStatus,
    allWorlds,
    locationQuests,
    previewMode,
  ]);

  const nextQuest = locationQuests.find((q) => q.order === quest.order + 1);
  const questCompleted =
    (progress.quests[quest.id] ?? quest.status) === "completed" ||
    awardedRef.current;
  const doneCount = quest.objectives.filter((o) => {
    if (questCompleted) return true;
    const actId = o.targetActivityId ?? "";
    return actId ? !!progress.activities[actId]?.completed : false;
  }).length;
  const world = allWorlds.find((w) => w.id === worldId);
  const worldStatus = world
    ? deriveWorldStatus(world, progress, allWorlds)
    : "locked";
  const nextWorld = world ? getNextWorld(world, allWorlds) : null;
  const nextWorldStatus = nextWorld
    ? deriveWorldStatus(nextWorld, progress, allWorlds)
    : "locked";
  const worldLocked =
    !previewMode &&
    hydrated &&
    !!world &&
    !isWorldAccessible(world, progress, allWorlds);

  if (worldLocked) {
    return (
      <section className="mx-auto max-w-[720px] space-y-5 pt-4">
        <Card className="p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--line)] text-[var(--muted)]">
            <Lock size={24} />
          </div>
          <h2 className="mt-3 text-xl font-black">World Locked</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Selesaikan world sebelumnya untuk mengakses quest ini.
          </p>
          <Link
            href={worldRoutes.explorer()}
            className="btn-primary mt-4 !w-auto px-5 inline-flex items-center gap-2"
          >
            Kembali ke Explorer <ArrowLeft size={16} />
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[720px] space-y-5 pt-4">
      <div className="text-center">
        <div className="text-6xl floaty">🎉</div>
        <p className="mt-3 text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">
          Quest Complete
        </p>
        <h1 className="mt-1 text-[32px] font-black">{quest.title}</h1>
        <p className="mt-2 text-[var(--muted)]">
          You completed the scenario and earned your rewards.
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3 text-center">
          <div className="rounded-2xl bg-[var(--primary-soft)] p-4">
            <Sparkles className="mx-auto text-[var(--primary)]" size={22} />
            <div className="mt-2 text-2xl font-black text-[var(--primary)]">
              +{quest.reward.exp}
            </div>
            <div className="text-xs font-bold text-[var(--muted)]">
              EXP Earned
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg)] p-4 border border-[var(--line)]">
            <CheckCircle2 className="mx-auto text-[var(--success)]" size={22} />
            <div className="mt-2 text-2xl font-black text-[var(--ink)]">
              {doneCount}/{quest.objectives.length}
            </div>
            <div className="text-xs font-bold text-[var(--muted)]">
              Objectives
            </div>
          </div>
          <div className="rounded-2xl bg-[#fff7ed] p-4">
            <Trophy className="mx-auto text-[var(--warning)]" size={22} />
            <div className="mt-2 text-lg font-black text-[var(--ink)]">
              {quest.reward.badge ?? "Quest Clear"}
            </div>
            <div className="text-xs font-bold text-[var(--muted)]">Reward</div>
          </div>
        </div>

        <div className="mt-5">
          <div className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">
            Objectives completed
          </div>
          <div className="mt-2 space-y-2">
            {quest.objectives.map((o) => (
              <div
                key={o.id}
                className="flex items-center gap-2 rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"
              >
                <CheckCircle2
                  size={16}
                  className="text-[var(--success)] shrink-0"
                />
                <span className="text-[var(--ink)]">{o.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <RewardChip exp={quest.reward.exp} badge={quest.reward.badge} />
        </div>
      </Card>

      {worldStatus === "completed" && nextWorld && (
        <Card className="p-5 border-[color:color-mix(in_srgb,var(--success)_30%,var(--line))] bg-[var(--success-bg)]">
          <div className="flex items-start gap-3">
            <div className="text-2xl">🌍</div>
            <div>
              <div className="font-black text-[var(--ink)]">
                World Completed!
              </div>
              <p className="text-sm text-[var(--muted)] mt-1">
                You completed {world?.name}.{" "}
                {nextWorldStatus !== "locked"
                  ? `${nextWorld.name} is now unlocked.`
                  : `${nextWorld.name} will unlock when requirements are met.`}
              </p>
              {nextWorldStatus !== "locked" && (
                <Link
                  href={worldRoutes.world(nextWorld.id)}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--primary)]"
                >
                  Enter {nextWorld.name} <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        {nextQuest ? (
          <Link
            href={worldRoutes.quest(worldId, nextQuest.id)}
            className="btn-primary !w-auto px-5 inline-flex items-center justify-center gap-2"
          >
            Next Quest <ArrowRight size={18} />
          </Link>
        ) : (
          <Link
            href={worldRoutes.location(worldId, quest.locationId)}
            className="btn-primary !w-auto px-5 inline-flex items-center justify-center gap-2"
          >
            Back to Location <ArrowRight size={18} />
          </Link>
        )}
        <Link
          href={worldRoutes.world(worldId)}
          className="btn-ghost !w-auto px-5 inline-flex items-center justify-center gap-2"
        >
          World Map
        </Link>
      </div>
    </section>
  );
}

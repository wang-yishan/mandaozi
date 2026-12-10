"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lock,
  Target,
} from "lucide-react";
import Link from "next/link";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { recordWorldEventAction } from "@/modules/world-client/composition/progress-actions";
import type { Quest } from "../../../types/quest";
import type { World } from "../../../types/world";
import {
  getQuestProgressPercent,
  resolveQuestStatus,
} from "../../../utils/progress";
import { worldRoutes } from "../../../utils/routes";
import { isWorldAccessible } from "../../../utils/world-progression";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import { ProgressBar } from "../shared/progress-bar";
import { RewardChip } from "../shared/reward-chip";
import { QuestTypeBadge, WorldStatusBadge } from "../shared/status-badge";

const REQ_QUEST_MAP: Record<string, string> = {
  "req-greet": "quest-greet-villager",
  "req-greet-tone": "quest-greet-villager",
};

export function QuestDetailView({
  worldId,
  quest,
  previewMode = false,
  onStartPlay,
  allWorlds,
}: {
  worldId: string;
  quest: Quest;
  previewMode?: boolean;
  onStartPlay?: () => void;
  allWorlds?: World[];
}) {
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const setQuestStatus = useWorldPrototypeProgress((s) => s.setQuestStatus);

  const status = hydrated ? resolveQuestStatus(quest, progress) : quest.status;
  const pct = hydrated ? getQuestProgressPercent(quest, progress) : 0;
  const requirements = quest.requirements.map((r) => {
    const depQuestId = r.targetId || REQ_QUEST_MAP[r.id];
    const mode = r.mode ?? "done";
    let met = r.met;
    if (depQuestId) {
      if (!hydrated) {
        met = false;
      } else if (mode === "percentage") {
        const questDone = progress.quests[depQuestId] === "completed";
        met = questDone || (r.targetPercent ?? 100) <= 0;
      } else {
        const questDone = progress.quests[depQuestId] === "completed";
        const activityDone = Boolean(
          progress.activities[depQuestId]?.completed,
        );
        met = questDone || activityDone;
      }
    }
    return { ...r, met };
  });
  const locked = status === "locked" || requirements.some((r) => !r.met);

  const handleStart = () => {
    if (locked) return;
    if (status === "available") {
      setQuestStatus(quest.id, "in_progress");
      void recordWorldEventAction({
        worldId,
        locationId: quest.locationId,
        questId: quest.id,
        eventType: "quest_started",
      });
    }
  };

  const world = allWorlds?.find((w) => w.id === worldId);
  const worldLocked =
    !previewMode &&
    hydrated &&
    !!allWorlds &&
    !!world &&
    !isWorldAccessible(world, progress, allWorlds);

  if (worldLocked) {
    return (
      <section className="mx-auto max-w-[980px] space-y-5">
        <Link
          href={worldRoutes.explorer()}
          className="inline-flex items-center gap-1 font-bold text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} /> Back to World Explorer
        </Link>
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
            className="btn-primary mt-5 !w-auto px-5 inline-flex items-center gap-2"
          >
            Kembali ke Explorer <ArrowRight size={16} />
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[980px] space-y-5">
      <Link
        href={worldRoutes.location(worldId, quest.locationId)}
        className="inline-flex items-center gap-1 font-bold text-sm text-[var(--muted)] hover:text-[var(--ink)]"
      >
        <ArrowLeft size={16} /> Back to Location
      </Link>

      <Card className="overflow-hidden p-0">
        <div className="bg-gradient-to-br from-[var(--primary-soft)] via-[var(--surface)] to-[#fff7ed] p-5 sm:p-7">
          <div className="flex flex-wrap gap-2">
            <QuestTypeBadge type={quest.type} />
            <WorldStatusBadge status={locked ? "locked" : status} />
          </div>
          <h1 className="mt-3 text-[30px] font-black leading-tight">
            {quest.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            {quest.description}
          </p>
          <div className="mt-4">
            <RewardChip exp={quest.reward.exp} badge={quest.reward.badge} />
          </div>
        </div>
        <div className="p-5 sm:p-7 space-y-5">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">
              Story
            </div>
            <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
              {quest.story}
            </p>
          </div>

          <div>
            <div className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">
              Requirements
            </div>
            <div className="mt-2 space-y-2">
              {requirements.length === 0 ? (
                <div className="text-sm text-[var(--muted)]">
                  No requirements. You can start this quest now.
                </div>
              ) : (
                requirements.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-sm">
                    {r.met ? (
                      <CheckCircle2
                        size={16}
                        className="text-[var(--success)]"
                      />
                    ) : (
                      <Lock size={16} className="text-[var(--muted)]" />
                    )}
                    <span
                      className={
                        r.met ? "text-[var(--ink)]" : "text-[var(--muted)]"
                      }
                    >
                      {r.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">
              <Target size={14} /> Objectives
            </div>
            <div className="mt-2 space-y-2">
              {quest.objectives.map((obj) => {
                const questCompleted =
                  (progress.quests[quest.id] ?? quest.status) === "completed";
                const done = hydrated
                  ? questCompleted ||
                    !!(
                      obj.targetActivityId &&
                      progress.activities[obj.targetActivityId]?.completed
                    )
                  : false;
                return (
                  <div
                    key={obj.id}
                    className="flex items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-sm"
                  >
                    {done ? (
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 text-[var(--success)] shrink-0"
                      />
                    ) : (
                      <Circle
                        size={16}
                        className="mt-0.5 text-[var(--muted)] shrink-0"
                      />
                    )}
                    <span
                      className={
                        done
                          ? "text-[var(--muted)] line-through"
                          : "text-[var(--ink)]"
                      }
                    >
                      {obj.text}
                    </span>
                    {obj.required && (
                      <span className="ml-auto text-[10px] font-black uppercase text-[var(--muted)]">
                        Required
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-[var(--muted)]">Quest progress</span>
              <span className="text-[var(--primary)]">{pct}%</span>
            </div>
            <ProgressBar value={pct} className="mt-2" />
          </div>

          <div className="flex flex-wrap gap-2">
            {locked ? (
              <span className="inline-flex min-h-[48px] items-center gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-5 text-sm font-bold text-[var(--muted)]">
                <Lock size={16} /> Complete requirements to unlock
              </span>
            ) : previewMode ? (
              <button
                type="button"
                onClick={() => {
                  handleStart();
                  onStartPlay?.();
                }}
                className="btn-primary !w-auto px-5 inline-flex items-center gap-2"
              >
                {status === "completed"
                  ? "Review Quest"
                  : status === "in_progress"
                    ? "Resume Quest"
                    : "Start Quest"}{" "}
                <ArrowRight size={18} />
              </button>
            ) : (
              <Link
                href={worldRoutes.questPlay(worldId, quest.id)}
                onClick={handleStart}
                className="btn-primary !w-auto px-5 inline-flex items-center gap-2"
              >
                {status === "completed"
                  ? "Review Quest"
                  : status === "in_progress"
                    ? "Resume Quest"
                    : "Start Quest"}{" "}
                <ArrowRight size={18} />
              </Link>
            )}
            {!previewMode && (
              <Link
                href={worldRoutes.location(worldId, quest.locationId)}
                className="btn-ghost !w-auto px-5 inline-flex items-center gap-2"
              >
                Back to Location
              </Link>
            )}
          </div>
        </div>
      </Card>
      <PageSubnav />
    </section>
  );
}

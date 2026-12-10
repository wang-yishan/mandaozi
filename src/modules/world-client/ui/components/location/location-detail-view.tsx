"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  MessageCircle,
  Target,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageSubnav } from "@/components/layout/page-subnav";
import { Card } from "@/components/ui/card";
import { getAcceptedQuestIdsAction } from "@/modules/world-management/server/quest-actions";
import type { Npc } from "../../../types/npc";
import type { Location, Region, World } from "../../../types/world";
import {
  getLocationProgressPercent,
  resolveLocationStatus,
  resolveQuestStatus,
} from "../../../utils/progress";
import { worldRoutes } from "../../../utils/routes";
import { isWorldAccessible } from "../../../utils/world-progression";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import { NpcInteractionDialog } from "../npc/npc-interaction-dialog";
import { ProgressBar } from "../shared/progress-bar";
import { RewardChip } from "../shared/reward-chip";
import { QuestTypeBadge, WorldStatusBadge } from "../shared/status-badge";

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function LocationDetailView({
  world,
  region,
  location,
  npcs,
  previewMode = false,
  onSelectQuest,
  allWorlds,
}: {
  world: World;
  region: Region;
  location: Location;
  npcs: Npc[];
  previewMode?: boolean;
  onSelectQuest?: (questId: string) => void;
  allWorlds?: World[];
}) {
  const worldId = world.id;
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const setDialogueResponse = useWorldPrototypeProgress(
    (s) => s.setDialogueResponse,
  );
  const [activeNpc, setActiveNpc] = useState<Npc | null>(null);

  const questIds = useMemo(
    () => location.quests.map((q) => q.id),
    [location.quests],
  );
  const acceptedQuestsQuery = useQuery({
    queryKey: ["accepted-quest-ids", location.id, questIds],
    queryFn: () => getAcceptedQuestIdsAction(questIds),
    staleTime: 15_000,
  });
  const acceptedQuestIds = useMemo(
    () => new Set(acceptedQuestsQuery.data ?? []),
    [acceptedQuestsQuery.data],
  );
  const visibleQuests = useMemo(
    () =>
      acceptedQuestsQuery.data === undefined
        ? [] // wait for query; avoids flashing locked/unaccepted quests
        : location.quests.filter((q) => acceptedQuestIds.has(q.id)),
    [acceptedQuestsQuery.data, location.quests, acceptedQuestIds],
  );

  const rawLocStatus = hydrated
    ? resolveLocationStatus(location, progress)
    : location.status;
  const firstLocationId = world.regions
    .slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((r) =>
      r.locations.slice().sort((a, b) => a.order - b.order),
    )[0]?.id;
  const worldAccessible = hydrated
    ? isWorldAccessible(world, progress, allWorlds ?? [world])
    : world.status !== "locked";
  const locStatus =
    worldAccessible &&
    location.id === firstLocationId &&
    rawLocStatus === "locked"
      ? "available"
      : rawLocStatus;
  const locPercent = hydrated
    ? getLocationProgressPercent(location, progress)
    : 0;
  const worldsForCheck = allWorlds ?? [world];
  const worldLocked =
    !previewMode &&
    hydrated &&
    !isWorldAccessible(world, progress, worldsForCheck);

  if (worldLocked) {
    return (
      <section className="mx-auto max-w-[1100px] space-y-5">
        {!previewMode && (
          <Link
            href={worldRoutes.explorer()}
            className="inline-flex items-center gap-1 font-bold text-sm text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft size={16} /> Back to World Explorer
          </Link>
        )}
        <Card className="p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--line)] text-[var(--muted)]">
            <Lock size={24} />
          </div>
          <h2 className="mt-3 text-xl font-black">World Locked</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Selesaikan world sebelumnya untuk membuka {world.name}.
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
    <section className="mx-auto max-w-[1100px] space-y-5">
      {!previewMode && (
        <Link
          href={worldRoutes.world(worldId)}
          className="inline-flex items-center gap-1 font-bold text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} /> Back to {world.name}
        </Link>
      )}

      <div
        className={`overflow-hidden rounded-[28px] border border-[var(--line)] bg-gradient-to-br ${location.sceneGradient}`}
      >
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">
                {world.name} · {region.name}
              </p>
              <h1 className="mt-2 flex items-center gap-3 text-[30px] font-black leading-tight">
                <span className="text-4xl">{location.sceneEmoji}</span>{" "}
                {location.name}
              </h1>
              <p className="mt-2 max-w-2xl text-[var(--muted)]">
                {location.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 items-center">
                <WorldStatusBadge status={locStatus} />
                <span className="text-xs font-bold text-[var(--muted)]">
                  {locPercent}% complete
                </span>
              </div>
            </div>
            <Card className="p-4 min-w-[220px] bg-[var(--surface)]/90">
              <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
                Scenario Goal
              </div>
              <p className="mt-2 text-sm font-bold text-[var(--ink)]">
                {location.scenario.goal}
              </p>
            </Card>
          </div>
          <div className="mt-4 max-w-md">
            <ProgressBar value={locPercent} />
          </div>
        </div>
      </div>

      <PageSubnav />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">
              Scenario
            </p>
            <h2 className="mt-1 text-xl font-black">
              {location.scenario.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
              {location.scenario.narrative}
            </p>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageCircle size={18} className="text-[var(--primary)]" />
              <h2 className="text-lg font-black">NPC Interaction</h2>
            </div>
            {npcs.length === 0 ? (
              <Card className="p-5 text-sm text-[var(--muted)]">
                No NPC dialogue available in this prototype location yet.
              </Card>
            ) : (
              npcs.map((npc) => {
                if (!npc) return null;
                const selectedResponse = hydrated
                  ? progress.dialogueResponses[npc.dialogue.id]
                  : undefined;
                return (
                  <Card key={npc.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--primary-soft)] text-2xl">
                          {npc.avatar}
                        </div>
                        <div>
                          <div className="font-black">{npc.name}</div>
                          <div className="text-xs text-[var(--muted)]">
                            {npc.role} · {npc.personality}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveNpc(npc)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface)]"
                      >
                        <MessageCircle size={14} />
                        Talk / Quests
                      </button>
                    </div>
                    <div className="mt-4 space-y-3">
                      {npc.dialogue.lines.map((line) => (
                        <div
                          key={line.id}
                          className={`rounded-2xl p-3 ${line.speaker === "npc" ? "bg-[var(--bg)] border border-[var(--line)]" : "bg-[var(--primary-soft)]/50"}`}
                        >
                          <div className="text-[11px] font-black uppercase tracking-[0.08em] text-[var(--muted)]">
                            {line.speaker === "npc" ? npc.name : "Narrator"}
                          </div>
                          {line.hanzi && (
                            <div className="hanzi text-lg font-bold mt-1 text-[var(--ink)]">
                              {line.hanzi}
                            </div>
                          )}
                          {line.pinyin && (
                            <div className="pinyin text-sm">{line.pinyin}</div>
                          )}
                          <p className="text-sm text-[var(--muted)] mt-1">
                            {line.translation ?? line.text}
                          </p>
                          {line.audioText && (
                            <button
                              type="button"
                              onClick={() => {
                                const text = line.audioText;
                                if (text) speak(text);
                              }}
                              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]"
                            >
                              <Volume2 size={14} /> Play audio
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4">
                      <div className="text-xs font-black uppercase tracking-[0.1em] text-[var(--muted)]">
                        Predefined response options
                      </div>
                      <div className="mt-2 grid gap-2">
                        {npc.dialogue.responses.map((resp) => {
                          const active = selectedResponse === resp.id;
                          return (
                            <button
                              key={resp.id}
                              type="button"
                              onClick={() =>
                                setDialogueResponse(npc.dialogue.id, resp.id)
                              }
                              className={`text-left rounded-xl border p-3 transition ${active ? "border-[var(--primary)] bg-[var(--primary-soft)]/40" : "border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--bg)]"}`}
                            >
                              {resp.hanzi && (
                                <div className="hanzi font-bold text-[var(--ink)]">
                                  {resp.hanzi}
                                </div>
                              )}
                              {resp.pinyin && (
                                <div className="pinyin text-xs">
                                  {resp.pinyin}
                                </div>
                              )}
                              <div className="text-sm text-[var(--muted)]">
                                {resp.text}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {selectedResponse && (
                        <div className="mt-3 rounded-xl bg-[var(--success-bg)] p-3 text-sm text-[var(--ink)]">
                          <b className="text-[var(--success)]">Feedback: </b>
                          {
                            npc.dialogue.responses.find(
                              (r) => r.id === selectedResponse,
                            )?.feedback
                          }
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-[var(--primary)]" />
              <h2 className="text-lg font-black">Available Quests</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Complete objectives to earn EXP and unlock new locations.
            </p>
            <div className="mt-4 space-y-3">
              {visibleQuests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--line)] p-4 text-sm text-[var(--muted)]">
                  No quests accepted yet. Talk to an NPC above to receive
                  quests.
                </div>
              ) : (
                visibleQuests.map((q) => {
                  const status = hydrated
                    ? resolveQuestStatus(q, progress)
                    : q.status;
                  const locked = status === "locked";
                  const inner = (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-4 ${locked ? "border-[var(--line)] bg-[var(--bg)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[color:color-mix(in_srgb,var(--primary)_30%,var(--line))]"}`}
                    >
                      <div className="flex flex-wrap gap-2">
                        <QuestTypeBadge type={q.type} />
                        <WorldStatusBadge status={status} />
                      </div>
                      <h3 className="mt-2 font-black text-[var(--ink)]">
                        {q.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {q.description}
                      </p>
                      <div className="mt-3 text-xs text-[var(--muted)]">
                        {q.objectiveCount} objectives
                      </div>
                      <div className="mt-2">
                        <RewardChip exp={q.reward.exp} badge={q.reward.badge} />
                      </div>
                      <div className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--primary)]">
                        {locked ? (
                          <>
                            <Lock size={14} /> Locked
                          </>
                        ) : (
                          <>
                            {status === "completed"
                              ? "Review quest"
                              : status === "in_progress"
                                ? "Resume quest"
                                : "View quest"}{" "}
                            <ArrowRight size={14} />
                          </>
                        )}
                      </div>
                    </div>
                  );
                  return locked ? (
                    <div key={q.id}>{inner}</div>
                  ) : previewMode ? (
                    <button
                      key={q.id}
                      type="button"
                      className="block w-full text-left"
                      onClick={() => onSelectQuest?.(q.id)}
                    >
                      {inner}
                    </button>
                  ) : (
                    <Link
                      key={q.id}
                      href={worldRoutes.quest(worldId, q.id)}
                      className="block"
                    >
                      {inner}
                    </Link>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>

      {activeNpc && (
        <NpcInteractionDialog
          npc={activeNpc}
          open={Boolean(activeNpc)}
          onClose={() => setActiveNpc(null)}
        />
      )}
    </section>
  );
}

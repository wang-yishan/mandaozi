"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ScrollText,
  X,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import type { Npc } from "@/modules/world-client/types/npc";
import {
  acceptQuestAction,
  completeObjectiveAction,
  getNpcInteractionAction,
  getUserQuestProgressAction,
} from "@/modules/world-management/server/quest-actions";
import { useLearnerStore } from "@/store/learner";

type Props = {
  npc: Npc;
  open: boolean;
  onClose: () => void;
};

type QuestView = {
  id: string;
  scenarioId: string;
  type: "main" | "side" | "challenge";
  order: number;
  title: string;
  description: string;
  story: string;
  rewardExp: number;
  objectiveCount: number;
  userStatus:
    | "locked"
    | "available"
    | "in_progress"
    | "completed"
    | "not_taken";
  userQuestId: string | null;
};

type DialogueLineView = {
  id: string;
  speaker: "npc" | "narrator";
  text: string;
  hanzi?: string;
  pinyin?: string;
  translation?: string;
  audioText?: string;
};

type InteractionState = {
  dialogue: { lines: DialogueLineView[]; responses: unknown[] };
  scenario: { id: string; title: string; goal: string } | null;
  quests: { main: QuestView[]; side: QuestView[] };
};

type ProgressObjective = {
  id: string;
  objectiveId: string;
  text: string;
  required: boolean;
  completed: boolean;
  completedAt: string | null;
};
type ProgressState = {
  userQuest: { id: string; questId: string; status: string; xpAwarded: number };
  objectives: ProgressObjective[];
} | null;

function QuestBadge({ type }: { type: QuestView["type"] }) {
  const label = type === "main" ? "Main Quest" : "Side Quest";
  const cls =
    type === "main"
      ? "bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/20"
      : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.08em] ${cls}`}
    >
      {label}
    </span>
  );
}

function StatusText({ status }: { status: QuestView["userStatus"] }) {
  if (status === "completed")
    return (
      <span className="text-xs font-bold text-emerald-600">Completed</span>
    );
  if (status === "in_progress")
    return (
      <span className="text-xs font-bold text-[var(--primary)]">
        In progress
      </span>
    );
  if (status === "locked")
    return (
      <span className="text-xs font-bold text-[var(--muted)]">Locked</span>
    );
  return (
    <span className="text-xs font-bold text-[var(--muted)]">Available</span>
  );
}

function asInteractionState(res: unknown): InteractionState | null {
  if (!res || typeof res !== "object") return null;
  const r = res as Record<string, unknown>;
  const dialogue = (r.dialogue ?? {}) as Record<string, unknown>;
  const scenario = (r.scenario ?? null) as {
    id: string;
    title: string;
    goal: string;
  } | null;
  const quests = (r.quests ?? {}) as Record<string, unknown>;
  return {
    dialogue: {
      lines: Array.isArray(dialogue.lines)
        ? (dialogue.lines as DialogueLineView[])
        : [],
      responses: Array.isArray(dialogue.responses) ? dialogue.responses : [],
    },
    scenario,
    quests: {
      main: Array.isArray(quests.main) ? (quests.main as QuestView[]) : [],
      side: Array.isArray(quests.side) ? (quests.side as QuestView[]) : [],
    },
  };
}

export function NpcInteractionDialog({ npc, open, onClose }: Props) {
  const queryClient = useQueryClient();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [localInteraction, setLocalInteraction] =
    useState<InteractionState | null>(null);
  const [activeProgress, setActiveProgress] = useState<ProgressState>(null);
  const [activeQuestId, setActiveQuestId] = useState<string | null>(null);

  const markQuestAcceptedLocal = useLearnerStore(
    (s) => s.markQuestAcceptedLocal,
  );
  const setNpcInteraction = useLearnerStore((s) => s.setNpcInteraction);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    setActiveProgress(null);
    setActiveQuestId(null);
    startTransition(async () => {
      try {
        const res = await getNpcInteractionAction(npc.id);
        if (cancelled) return;
        if (!res) {
          setError("NPC not found.");
          return;
        }
        const normalized = asInteractionState(res);
        setLocalInteraction(normalized);
        setNpcInteraction(res as never);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "";
        if (!cancelled)
          setError(
            message === "UNAUTHORIZED"
              ? "Please log in to accept quests."
              : "Failed to load interaction.",
          );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, npc.id, setNpcInteraction]);

  async function refreshProgress(userQuestId: string) {
    try {
      const p = await getUserQuestProgressAction(userQuestId);
      setActiveProgress((p as ProgressState) ?? null);
    } catch {
      // ignore
    }
  }

  function handleAccept(quest: QuestView) {
    setError(null);
    startTransition(async () => {
      try {
        const res = await acceptQuestAction({
          questId: quest.id,
          npcId: npc.id,
        });
        if (!res.ok) {
          setError(
            res.error === "ALREADY_ACCEPTED"
              ? "You have already accepted this quest."
              : "Could not accept quest.",
          );
          const fresh = await getNpcInteractionAction(npc.id);
          if (fresh) setLocalInteraction(asInteractionState(fresh));
          return;
        }
        markQuestAcceptedLocal(quest.id, res.userQuestId);
        setLocalInteraction((prev) => {
          if (!prev) return prev;
          const update = (list: QuestView[]) =>
            list.map((q) =>
              q.id === quest.id
                ? {
                    ...q,
                    userStatus: "in_progress" as const,
                    userQuestId: res.userQuestId,
                  }
                : q,
            );
          return {
            ...prev,
            quests: {
              main: update(prev.quests.main),
              side: update(prev.quests.side),
            },
          };
        });
        setActiveQuestId(res.userQuestId);
        await refreshProgress(res.userQuestId);
        await queryClient.invalidateQueries({
          queryKey: ["accepted-quest-ids"],
        });
        await queryClient.invalidateQueries({ queryKey: ["user-quests"] });
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "";
        setError(
          message === "UNAUTHORIZED"
            ? "Please log in to accept quests."
            : "Failed to accept quest.",
        );
      }
    });
  }

  function handleOpenProgress(quest: QuestView) {
    if (!quest.userQuestId) return;
    setActiveQuestId(quest.userQuestId);
    startTransition(async () => {
      if (quest.userQuestId) await refreshProgress(quest.userQuestId);
    });
  }

  function handleCompleteObjective(objectiveId: string) {
    if (!activeQuestId) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await completeObjectiveAction({
          userQuestId: activeQuestId,
          objectiveId,
        });
        if (!res.ok) {
          setError("Could not update objective.");
          return;
        }
        await refreshProgress(activeQuestId);
        const fresh = await getNpcInteractionAction(npc.id);
        if (fresh) setLocalInteraction(asInteractionState(fresh));
        await queryClient.invalidateQueries({
          queryKey: ["accepted-quest-ids"],
        });
        await queryClient.invalidateQueries({ queryKey: ["user-quests"] });
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "";
        setError(
          message === "UNAUTHORIZED"
            ? "Please log in."
            : "Failed to update objective.",
        );
      }
    });
  }

  if (!open) return null;

  const lines =
    localInteraction?.dialogue?.lines ??
    (npc.dialogue?.lines as unknown as DialogueLineView[]) ??
    [];
  const mainQuests = localInteraction?.quests?.main ?? [];
  const sideQuests = localInteraction?.quests?.side ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] border border-[var(--line)] bg-[var(--surface)] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] p-5">
          <div className="flex items-start gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--primary-soft)] text-2xl">
              {npc.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black">{npc.name}</h2>
                <span className="text-xs font-bold text-[var(--muted)]">
                  {npc.role}
                </span>
              </div>
              <p className="text-sm text-[var(--muted)]">{npc.personality}</p>
              {localInteraction?.scenario && (
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Scenario:{" "}
                  <span className="font-semibold text-[var(--ink)]">
                    {localInteraction.scenario.title}
                  </span>
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center gap-2">
              <MessageCircle size={16} className="text-[var(--primary)]" />
              <h3 className="text-sm font-black uppercase tracking-[0.08em] text-[var(--muted)]">
                Dialogue
              </h3>
            </div>
            <div className="space-y-2">
              {lines.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">...</p>
              ) : (
                lines.map((line) => (
                  <div
                    key={line.id}
                    className={`rounded-2xl p-3 ${line.speaker === "npc" ? "bg-[var(--bg)] border border-[var(--line)]" : "bg-[var(--primary-soft)]/50"}`}
                  >
                    <div className="text-[11px] font-black uppercase tracking-[0.08em] text-[var(--muted)]">
                      {line.speaker === "npc" ? npc.name : "Narrator"}
                    </div>
                    {line.hanzi && (
                      <div className="hanzi mt-1 text-base font-bold text-[var(--ink)]">
                        {line.hanzi}
                      </div>
                    )}
                    {line.pinyin && (
                      <div className="pinyin text-sm">{line.pinyin}</div>
                    )}
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {line.translation ?? line.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <ScrollText size={16} className="text-[var(--primary)]" />
              <h3 className="text-sm font-black uppercase tracking-[0.08em] text-[var(--muted)]">
                Quests
              </h3>
              {pending && (
                <Loader2
                  size={14}
                  className="animate-spin text-[var(--muted)]"
                />
              )}
            </div>

            {mainQuests.length === 0 && sideQuests.length === 0 ? (
              <Card className="p-4 text-sm text-[var(--muted)]">
                No quests available from this NPC right now.
              </Card>
            ) : (
              <div className="space-y-3">
                {[...mainQuests, ...sideQuests].map((quest) => (
                  <Card key={quest.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <QuestBadge type={quest.type} />
                          <StatusText status={quest.userStatus} />
                        </div>
                        <h4 className="mt-2 font-black text-[var(--ink)]">
                          {quest.title}
                        </h4>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {quest.description}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                          <span className="font-semibold">
                            Reward: {quest.rewardExp} XP
                          </span>
                          <span>
                            {quest.objectiveCount} objective
                            {quest.objectiveCount === 1 ? "" : "s"}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {quest.userStatus === "not_taken" && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => handleAccept(quest)}
                            className="btn-primary !w-auto px-4 py-2 text-sm disabled:opacity-60"
                          >
                            Accept
                          </button>
                        )}
                        {(quest.userStatus === "in_progress" ||
                          quest.userStatus === "completed") &&
                          quest.userQuestId && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() => handleOpenProgress(quest)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm font-bold text-[var(--ink)] hover:bg-[var(--surface)] disabled:opacity-60"
                            >
                              <BookOpen size={14} />{" "}
                              {activeQuestId === quest.userQuestId
                                ? "Refresh"
                                : "View"}
                            </button>
                          )}
                      </div>
                    </div>

                    {activeQuestId &&
                      quest.userQuestId === activeQuestId &&
                      activeProgress?.userQuest && (
                        <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="text-xs font-black uppercase tracking-[0.08em] text-[var(--muted)]">
                              Objectives
                            </div>
                            {activeProgress.userQuest.status ===
                              "completed" && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                                <CheckCircle2 size={14} /> Completed (+
                                {activeProgress.userQuest.xpAwarded} XP)
                              </span>
                            )}
                          </div>
                          {activeProgress.objectives.length === 0 ? (
                            <p className="text-sm text-[var(--muted)]">
                              No objectives.
                            </p>
                          ) : (
                            <ul className="space-y-2">
                              {activeProgress.objectives.map((obj) => (
                                <li
                                  key={obj.id}
                                  className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2"
                                >
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] ${obj.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-[var(--line)] text-[var(--muted)]"}`}
                                    >
                                      {obj.completed ? "?" : ""}
                                    </span>
                                    <span
                                      className={`text-sm ${obj.completed ? "text-[var(--muted)] line-through" : "text-[var(--ink)]"}`}
                                    >
                                      {obj.text}
                                    </span>
                                  </div>
                                  {!obj.completed &&
                                    activeProgress.userQuest.status !==
                                      "completed" && (
                                      <button
                                        type="button"
                                        disabled={pending}
                                        onClick={() =>
                                          handleCompleteObjective(
                                            obj.objectiveId,
                                          )
                                        }
                                        className="text-xs font-bold text-[var(--primary)] hover:underline disabled:opacity-60"
                                      >
                                        Mark done
                                      </button>
                                    )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

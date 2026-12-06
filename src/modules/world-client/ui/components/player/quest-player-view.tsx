"use client";

import {
  ArrowRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { recordWorldEventAction } from "@/modules/world-client/composition/progress-actions";
import { useHydrated } from "../../hooks/use-hydrated";
import { useWorldPrototypeProgress } from "../../hooks/use-world-prototype-progress";
import type { QuestActivity } from "../../../types/activity";
import type { Quest } from "../../../types/quest";
import type { World } from "../../../types/world";
import { worldRoutes } from "../../../utils/routes";
import { isWorldAccessible } from "../../../utils/world-progression";
import { ProgressBar } from "../shared/progress-bar";

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

type AnswerState = "idle" | "correct" | "wrong";

export function QuestPlayerView({
  worldId,
  quest,
  activities,
  previewMode = false,
  onComplete,
  allWorlds,
}: {
  worldId: string;
  quest: Quest;
  activities: QuestActivity[];
  previewMode?: boolean;
  onComplete?: () => void;
  allWorlds?: World[];
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const progress = useWorldPrototypeProgress();
  const setQuestStatus = useWorldPrototypeProgress((s) => s.setQuestStatus);
  const completeActivity = useWorldPrototypeProgress((s) => s.completeActivity);
  const setLastPlayedQuest = useWorldPrototypeProgress(
    (s) => s.setLastPlayedQuest,
  );

  const [index, setIndex] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  // matching state
  const [matchLeft, setMatchLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<string | null>(null);
  // arrangement state
  const [arranged, setArranged] = useState<
    Array<{ id: string; token: string; poolIndex: number }>
  >([]);
  const activity = activities[index];
  const total = activities.length;
  const doneInStore = activities.filter(
    (a) => progress.activities[a.id]?.completed,
  ).length;
  const progressPct = total
    ? Math.round(((index + (answerState === "correct" ? 1 : 0)) / total) * 100)
    : 0;

  const world = allWorlds?.find((w) => w.id === worldId);
  const worldLocked =
    !previewMode &&
    hydrated &&
    !!allWorlds &&
    !!world &&
    !isWorldAccessible(world, progress, allWorlds);

  if (worldLocked) {
    return (
      <section className="mx-auto max-w-[720px] space-y-4">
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
            Kembali ke Explorer <ArrowRight size={16} />
          </Link>
        </Card>
      </section>
    );
  }

  if (!activity) {
    return (
      <section className="mx-auto max-w-[720px] space-y-4">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-black">No activities available</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            This quest prototype doesn&apos;t have playable activities yet.
          </p>
          {previewMode ? (
            <button
              type="button"
              onClick={() => onComplete?.()}
              className="btn-primary mt-4 !w-auto px-5 inline-flex items-center gap-2"
            >
              Back to Preview <ArrowRight size={16} />
            </button>
          ) : (
            <Link
              href={worldRoutes.quest(worldId, quest.id)}
              className="btn-primary mt-4 !w-auto px-5 inline-flex items-center gap-2"
            >
              Back to Quest <ArrowRight size={16} />
            </Link>
          )}
        </Card>
      </section>
    );
  }

  const resetLocal = () => {
    setAnswerState("idle");
    setSelectedOption(null);
    setMatchLeft(null);
    setMatchedIds([]);
    setWrongPair(null);
    setArranged([]);
  };

  const goNext = () => {
    if (index < total - 1) {
      setIndex((i) => i + 1);
      resetLocal();
    } else {
      if (previewMode) {
        onComplete?.();
        return;
      }
      router.push(worldRoutes.questComplete(worldId, quest.id));
    }
  };

  const markCorrect = () => {
    setAnswerState("correct");
    completeActivity(activity.id, true);
    setQuestStatus(quest.id, "in_progress");
    setLastPlayedQuest(quest.id);
    if (!previewMode)
      void recordWorldEventAction({
        worldId,
        questId: quest.id,
        activityId: activity.id,
        eventType: "activity_completed",
        score: 100,
        exp: activity.xp ?? 0,
      });
  };
  const markWrong = (optionId?: string) => {
    setAnswerState("wrong");
    if (optionId) setSelectedOption(optionId);
  };

  const submitOption = (optionId: string, correctId: string) => {
    if (answerState === "correct") return;
    setSelectedOption(optionId);
    if (optionId === correctId) markCorrect();
    else markWrong(optionId);
  };

  const submitArrangement = () => {
    if (activity.kind !== "sentence_arrangement" || answerState === "correct")
      return;
    const correct = activity.payload.correctOrder;
    const ok =
      arranged.length === correct.length &&
      arranged.every((t, i) => t.token === correct[i]);
    if (ok) markCorrect();
    else setAnswerState("wrong");
  };

  const canContinue =
    answerState === "correct" ||
    (activity.kind === "vocabulary_matching" &&
      matchedIds.length === activity.payload.pairs.length);

  return (
    <section className="mx-auto max-w-[760px] space-y-4">
      <div className="flex items-center gap-2">
        {previewMode ? (
          <button
            type="button"
            onClick={() => onComplete?.()}
            aria-label="Exit preview"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)]"
          >
            <X size={20} />
          </button>
        ) : (
          <Link
            href={worldRoutes.quest(worldId, quest.id)}
            aria-label="Exit player"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)]"
          >
            <X size={20} />
          </Link>
        )}
        <div className="flex-1">
          <ProgressBar value={progressPct} />
        </div>
        <span className="text-sm font-black whitespace-nowrap">
          {index + 1}/{total}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="font-bold text-[var(--muted)]">
          {quest.title} · {activity.title}
        </p>
        <p className="text-xs font-bold text-[var(--muted)]">
          {hydrated ? doneInStore : 0}/{total} completed
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">
          {activity.title}
        </p>
        <h1 className="mt-2 text-[24px] font-black leading-tight">
          {activity.prompt}
        </h1>

        <div className="mt-5">
          {activity.kind === "hanzi_recognition" && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-4 text-center">
                <div className="text-xs font-bold text-[var(--muted)]">
                  Target meaning
                </div>
                <div className="mt-1 text-2xl font-black text-[var(--ink)]">
                  “{activity.payload.meaning}”
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {activity.payload.options.map((opt) => {
                  const active = selectedOption === opt.id;
                  const correct = opt.id === activity.payload.correctOptionId;
                  const show = answerState !== "idle" && active;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        submitOption(opt.id, activity.payload.correctOptionId)
                      }
                      className="rounded-2xl border p-4 text-center transition"
                      style={{
                        borderColor: show
                          ? correct
                            ? "var(--success)"
                            : "var(--danger)"
                          : active
                            ? "var(--primary)"
                            : "var(--line)",
                        background: show
                          ? correct
                            ? "var(--success-bg)"
                            : "var(--danger-bg)"
                          : "var(--surface)",
                      }}
                    >
                      <div className="hanzi text-3xl font-black">
                        {opt.hanzi}
                      </div>
                      <div className="pinyin text-sm mt-1">{opt.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activity.kind === "vocabulary_matching" && (
            <VocabularyMatching
              activity={activity}
              matchedIds={matchedIds}
              setMatchedIds={setMatchedIds}
              matchLeft={matchLeft}
              setMatchLeft={setMatchLeft}
              wrongPair={wrongPair}
              setWrongPair={setWrongPair}
              onComplete={() => {
                setAnswerState("correct");
                completeActivity(activity.id, true);
                setQuestStatus(quest.id, "in_progress");
                setLastPlayedQuest(quest.id);
              }}
            />
          )}

          {activity.kind === "listening_comprehension" && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => speak(activity.payload.audioText)}
                className="btn-ghost w-full flex items-center justify-center gap-2"
              >
                <Volume2 size={18} /> {activity.payload.audioLabel}
              </button>
              <div className="grid gap-2">
                {activity.payload.options.map((opt) => {
                  const active = selectedOption === opt.id;
                  const correct = opt.id === activity.payload.correctOptionId;
                  const show = answerState !== "idle" && active;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        submitOption(opt.id, activity.payload.correctOptionId)
                      }
                      className="rounded-xl border p-3 text-left text-sm font-bold transition"
                      style={{
                        borderColor: show
                          ? correct
                            ? "var(--success)"
                            : "var(--danger)"
                          : active
                            ? "var(--primary)"
                            : "var(--line)",
                        background: show
                          ? correct
                            ? "var(--success-bg)"
                            : "var(--danger-bg)"
                          : "var(--surface)",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {answerState === "correct" && activity.payload.transcript && (
                <p className="text-sm text-[var(--muted)]">
                  Transcript:{" "}
                  <span className="font-bold text-[var(--ink)]">
                    {activity.payload.transcript}
                  </span>
                </p>
              )}
            </div>
          )}

          {activity.kind === "sentence_arrangement" && (
            <div className="space-y-4">
              <div className="min-h-[64px] rounded-2xl border border-dashed border-[var(--line)] bg-[var(--bg)] p-3 flex flex-wrap gap-2">
                {arranged.length === 0 ? (
                  <span className="text-sm text-[var(--muted)]">
                    Tap words below to build the sentence…
                  </span>
                ) : (
                  arranged.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        answerState !== "correct" &&
                        setArranged((a) => a.filter((x) => x.id !== item.id))
                      }
                      className="chip !min-h-[40px] active"
                    >
                      {item.token}
                    </button>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {activity.payload.tokens.map((token, i) => {
                  const used = arranged.some((a) => a.poolIndex === i);
                  return (
                    <button
                      key={`pool-${i}-${token}`}
                      type="button"
                      disabled={answerState === "correct" || used}
                      onClick={() =>
                        setArranged((a) => [
                          ...a,
                          { id: `arr-${i}-${a.length}`, token, poolIndex: i },
                        ])
                      }
                      className="chip !min-h-[40px] disabled:opacity-40"
                    >
                      {token}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setArranged([])}
                  disabled={answerState === "correct"}
                  className="btn-ghost !w-auto px-4 !min-h-[44px] inline-flex items-center gap-2"
                >
                  <RotateCcw size={15} /> Reset
                </button>
                <button
                  type="button"
                  onClick={submitArrangement}
                  disabled={answerState === "correct" || arranged.length === 0}
                  className="btn-primary !w-auto px-5 !min-h-[44px]"
                >
                  Check
                </button>
              </div>
              <p className="text-sm text-[var(--muted)]">
                Translation hint: {activity.payload.translation}
              </p>
            </div>
          )}

          {activity.kind === "dialogue_practice" && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-4">
                <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
                  <span className="text-xl">{activity.payload.npcAvatar}</span>{" "}
                  {activity.payload.npcName}
                </div>
                {activity.payload.npcLineHanzi && (
                  <div className="hanzi text-lg font-bold mt-2">
                    {activity.payload.npcLineHanzi}
                  </div>
                )}
                {activity.payload.npcLinePinyin && (
                  <div className="pinyin text-sm">
                    {activity.payload.npcLinePinyin}
                  </div>
                )}
                <p className="text-sm text-[var(--muted)] mt-1">
                  {activity.payload.npcLine}
                </p>
              </div>
              <div className="grid gap-2">
                {activity.payload.options.map((opt) => {
                  const active = selectedOption === opt.id;
                  const show = answerState !== "idle" && active;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        submitOption(
                          opt.id,
                          activity.payload.options.find((o) => o.isCorrect)
                            ?.id ?? "",
                        )
                      }
                      className="rounded-xl border p-3 text-left transition"
                      style={{
                        borderColor: show
                          ? opt.isCorrect
                            ? "var(--success)"
                            : "var(--danger)"
                          : active
                            ? "var(--primary)"
                            : "var(--line)",
                        background: show
                          ? opt.isCorrect
                            ? "var(--success-bg)"
                            : "var(--danger-bg)"
                          : "var(--surface)",
                      }}
                    >
                      {opt.hanzi && (
                        <div className="hanzi font-bold">{opt.hanzi}</div>
                      )}
                      {opt.pinyin && (
                        <div className="pinyin text-xs">{opt.pinyin}</div>
                      )}
                      <div className="text-sm text-[var(--muted)]">
                        {opt.text}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Card>

      {answerState !== "idle" && (
        <Card
          className={`p-4 ${answerState === "correct" ? "bg-[var(--success-bg)] border-[color:color-mix(in_srgb,var(--success)_30%,var(--line))]" : "bg-[var(--danger-bg)] border-[color:color-mix(in_srgb,var(--danger)_30%,var(--line))]"}`}
        >
          <div className="flex items-start gap-2">
            <CheckCircle2
              size={18}
              className={
                answerState === "correct"
                  ? "text-[var(--success)] mt-0.5"
                  : "text-[var(--danger)] mt-0.5"
              }
            />
            <div>
              <div className="font-black text-[var(--ink)]">
                {answerState === "correct"
                  ? `Correct! +${activity.xp} XP`
                  : "Not quite — try again"}
              </div>
              <p className="text-sm text-[var(--muted)] mt-1">
                {answerState === "correct"
                  ? activity.feedbackCorrect
                  : activity.feedbackWrong}
              </p>
              {answerState === "wrong" &&
                activity.kind === "dialogue_practice" &&
                selectedOption && (
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {
                      activity.payload.options.find(
                        (o) => o.id === selectedOption,
                      )?.responseFeedback
                    }
                  </p>
                )}
            </div>
          </div>
        </Card>
      )}

      <div className="sticky bottom-[calc(88px+env(safe-area-inset-bottom))] lg:bottom-4 space-y-2">
        {answerState === "correct" || canContinue ? (
          <button
            type="button"
            onClick={goNext}
            className="btn-primary flex items-center justify-center gap-2 shadow-xl"
          >
            {index < total - 1 ? "Next Activity" : "Complete Quest"}{" "}
            <ArrowRight size={18} />
          </button>
        ) : answerState === "wrong" ? (
          <button
            type="button"
            onClick={() => {
              setAnswerState("idle");
              setSelectedOption(null);
              if (activity.kind === "sentence_arrangement") setArranged([]);
            }}
            className="btn-ghost w-full flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} /> Try Again
          </button>
        ) : (
          <div className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-center text-sm font-bold text-[var(--muted)]">
            {activity.kind === "vocabulary_matching"
              ? "Match all pairs to continue."
              : activity.kind === "sentence_arrangement"
                ? "Arrange the sentence then check your answer."
                : "Choose an answer to continue."}
          </div>
        )}
      </div>
    </section>
  );
}

function VocabularyMatching({
  activity,
  matchedIds,
  setMatchedIds,
  matchLeft,
  setMatchLeft,
  wrongPair,
  setWrongPair,
  onComplete,
}: {
  activity: Extract<QuestActivity, { kind: "vocabulary_matching" }>;
  matchedIds: string[];
  setMatchedIds: (v: string[] | ((p: string[]) => string[])) => void;
  matchLeft: string | null;
  setMatchLeft: (v: string | null) => void;
  wrongPair: string | null;
  setWrongPair: (v: string | null) => void;
  onComplete: () => void;
}) {
  const pairs = activity.payload.pairs;
  const lefts = pairs.map((p) => ({
    id: p.id,
    label: p.left,
    side: "left" as const,
  }));
  const rights = pairs.map((p) => ({
    id: p.id,
    label: p.right,
    side: "right" as const,
  }));
  // deterministic shuffle by simple rotate to keep SSR stable enough? just static order by different map
  const rightOrder = [rights[1], rights[2], rights[0]].filter(
    Boolean,
  ) as typeof rights;

  const handleLeft = (id: string) => {
    if (matchedIds.includes(id)) return;
    setWrongPair(null);
    setMatchLeft(id);
  };
  const handleRight = (id: string) => {
    if (matchedIds.includes(id) || !matchLeft) return;
    if (matchLeft === id) {
      const next = [...matchedIds, id];
      setMatchedIds(next);
      setMatchLeft(null);
      setWrongPair(null);
      if (next.length === pairs.length) onComplete();
    } else {
      setWrongPair(id);
      setTimeout(() => setWrongPair(null), 500);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="space-y-2">
        {lefts.map((l) => {
          const done = matchedIds.includes(l.id);
          const active = matchLeft === l.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => handleLeft(l.id)}
              className="w-full rounded-xl border p-3 text-left font-bold transition"
              style={{
                borderColor: done
                  ? "var(--success)"
                  : active
                    ? "var(--primary)"
                    : "var(--line)",
                background: done
                  ? "var(--success-bg)"
                  : active
                    ? "var(--primary-soft)"
                    : "var(--surface)",
              }}
            >
              <span className="hanzi">{l.label}</span> {done && "✓"}
            </button>
          );
        })}
      </div>
      <div className="space-y-2">
        {rightOrder.map((r) => {
          const done = matchedIds.includes(r.id);
          const wrong = wrongPair === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => handleRight(r.id)}
              className="w-full rounded-xl border p-3 text-left font-bold transition"
              style={{
                borderColor: done
                  ? "var(--success)"
                  : wrong
                    ? "var(--danger)"
                    : "var(--line)",
                background: done
                  ? "var(--success-bg)"
                  : wrong
                    ? "var(--danger-bg)"
                    : "var(--surface)",
              }}
            >
              {r.label} {done && "✓"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

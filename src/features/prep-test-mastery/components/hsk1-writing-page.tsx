"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Save,
  StepForward,
  Volume2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type HanziWriterMode,
  useHanziWriter,
} from "@/features/playground/writing/hooks/use-hanzi-writer";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import {
  isSpeechSupported,
  speakChinese,
  stopSpeech,
} from "../adapters/speech.web";
import {
  loadWritingProgress,
  saveWritingProgress,
} from "../adapters/writing-progress.web";
import {
  HSK1_CHARACTERS,
  HSK1_WORD_COUNT,
  type Hsk1Character,
} from "../data/hsk1-vocab";
import {
  countDone,
  createWritingProgress,
  getNote,
  isDone,
  setNote,
  toggleDone,
  type WritingProgress,
} from "../lib/writing-progress";

const PAGE_SIZE = 60;
const MODES: HanziWriterMode[] = ["stroke", "animation", "test"];

type DoneFilter = "all" | "done" | "not-done";

function modeLabelKey(mode: HanziWriterMode): string {
  if (mode === "stroke") return "prepTestMasteryWritingModeStroke";
  if (mode === "animation") return "prepTestMasteryWritingModeAnimation";
  return "prepTestMasteryWritingModeTest";
}

const DEFAULT_CHARACTER: Hsk1Character = HSK1_CHARACTERS[0] ?? {
  char: "爱",
  pinyin: "ài",
  meaningEn: "love",
  meaningId: "cinta/suka",
  sourceWord: "爱",
  sourcePinyin: "ài",
};

export function Hsk1WritingPage() {
  const t = useTranslation("dashboard");
  const [selected, setSelected] = useState<Hsk1Character>(DEFAULT_CHARACTER);
  const [mode, setMode] = useState<HanziWriterMode>("stroke");
  const [isPaused, setIsPaused] = useState(false);
  const [strokeStep, setStrokeStep] = useState(0);
  const [isStrokeAnimating, setIsStrokeAnimating] = useState(false);

  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [doneFilter, setDoneFilter] = useState<DoneFilter>("all");

  const [progress, setProgress] = useState<WritingProgress>(
    createWritingProgress(),
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">(
    "idle",
  );
  const [speechOk, setSpeechOk] = useState(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const {
    containerRef,
    status,
    error,
    info,
    testStatus,
    play,
    pause,
    resume,
    nextStroke,
    restart,
  } = useHanziWriter({ char: selected.char, mode });

  useEffect(() => {
    setSpeechOk(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    const loaded = loadWritingProgress();
    progressRef.current = loaded;
    setProgress(loaded);
    setNoteDraft(getNote(loaded, DEFAULT_CHARACTER.char));
  }, []);

  useEffect(() => {
    setNoteDraft(getNote(progressRef.current, selected.char));
    setSaveStatus("idle");
  }, [selected.char]);

  useEffect(() => {
    // Reset transient mode state when the drawn character or mode changes.
    void selected.char;
    void mode;
    setStrokeStep(0);
    setIsStrokeAnimating(false);
    setIsPaused(false);
  }, [selected.char, mode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HSK1_CHARACTERS.filter((c) => {
      const matchesQuery =
        !q ||
        c.char.includes(q) ||
        c.sourceWord.includes(q) ||
        c.pinyin.toLowerCase().includes(q) ||
        c.meaningEn.toLowerCase().includes(q) ||
        c.meaningId.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (doneFilter === "done") return isDone(progress, c.char);
      if (doneFilter === "not-done") return !isDone(progress, c.char);
      return true;
    });
  }, [query, doneFilter, progress]);

  const visible = filtered.slice(0, visibleCount);
  const doneCount = countDone(
    progress,
    HSK1_CHARACTERS.map((c) => c.char),
  );
  const selectedDone = isDone(progress, selected.char);
  const savedNote = getNote(progress, selected.char);
  const isDirty = noteDraft !== savedNote;
  const totalStrokes = info?.strokeCount || info?.strokeOrder?.length || 0;

  const persistProgress = useCallback((next: WritingProgress): boolean => {
    const result = saveWritingProgress(next);
    if (result.ok) {
      setProgress(next);
      setSaveStatus("saved");
      return true;
    }
    setSaveStatus("error");
    return false;
  }, []);

  const handleSelect = useCallback((item: Hsk1Character) => {
    setSelected(item);
  }, []);

  const handleModeChange = (nextMode: HanziWriterMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
  };

  const handleRestart = useCallback(() => {
    setStrokeStep(0);
    setIsStrokeAnimating(false);
    setIsPaused(false);
    restart();
  }, [restart]);

  const handlePlay = useCallback(() => {
    play();
    setIsPaused(false);
  }, [play]);

  const handlePause = useCallback(() => {
    pause();
    setIsPaused(true);
  }, [pause]);

  const handleResume = useCallback(() => {
    resume();
    setIsPaused(false);
  }, [resume]);

  const handleNextStroke = useCallback(() => {
    if (isStrokeAnimating) return;
    if (totalStrokes > 0 && strokeStep >= totalStrokes) return;
    setIsStrokeAnimating(true);
    nextStroke(() => {
      setStrokeStep((s) => s + 1);
      setIsStrokeAnimating(false);
    });
  }, [isStrokeAnimating, totalStrokes, strokeStep, nextStroke]);

  const handleSpeak = useCallback(() => {
    speakChinese(selected.char);
  }, [selected.char]);

  const handleToggleDone = useCallback(() => {
    const next = toggleDone(progress, selected.char);
    persistProgress(next);
  }, [progress, selected.char, persistProgress]);

  const handleSaveNote = useCallback(() => {
    const next = setNote(progress, selected.char, noteDraft);
    persistProgress(next);
  }, [progress, selected.char, noteDraft, persistProgress]);

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/prep-test-mastery/hsk/hsk1"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("prepTestMasteryHsk1")}
        </Link>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {t("prepTestMasteryHsk1")} · {t("prepTestMasteryWriting")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryWriting")}
        </h1>
        <p className="text-[var(--muted)] mt-1">
          {t("prepTestMasteryWritingDesc")}
        </p>
        <p className="mt-2 text-xs font-medium text-[var(--muted)]">
          HSK 3.0 Level 1 · {HSK1_WORD_COUNT} words ·{" "}
          {t("prepTestMasteryWritingDoneCount", {
            done: doneCount.done,
            total: doneCount.total,
          })}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">
                {t("prepTestMasteryMeaning")}
              </p>
              <p className="text-base font-semibold text-[var(--ink)]">
                {selected.meaningId}{" "}
                <span className="text-[var(--muted)] font-normal">
                  ({selected.meaningEn})
                </span>
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {t("prepTestMasteryExample")}:{" "}
                <span className="text-[var(--ink)]">{selected.sourceWord}</span>
                {selected.sourceWord !== selected.char ? (
                  <span className="text-[var(--muted)]">
                    {" "}
                    ({selected.sourcePinyin})
                  </span>
                ) : null}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-5xl font-semibold text-[var(--ink)]">
                {selected.char}
              </span>
              <button
                type="button"
                onClick={handleSpeak}
                disabled={!speechOk}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--primary)] disabled:opacity-40"
                aria-label={t("prepTestMasteryPlayAudio")}
                title={t("prepTestMasteryPlayAudio")}
              >
                <Volume2 size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="sr-only">
              {t("prepTestMasteryWritingModeStroke")}
            </legend>
            {MODES.map((m) => {
              const active = m === mode;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  aria-pressed={active}
                  className={`inline-flex min-h-10 items-center rounded-full border px-3 text-sm font-semibold transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                  }`}
                >
                  {t(modeLabelKey(m))}
                </button>
              );
            })}
          </fieldset>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 flex items-center justify-center min-h-[300px]">
            {status === "error" ? (
              <p className="text-sm text-red-600">{error ?? "Error"}</p>
            ) : (
              <div
                ref={containerRef}
                className="flex items-center justify-center"
                aria-label={selected.char}
                role="img"
              />
            )}
          </div>

          {status === "loading" ? (
            <p className="text-sm text-[var(--muted)]">Loading...</p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {mode === "stroke" ? (
              <>
                <button
                  type="button"
                  onClick={handleNextStroke}
                  disabled={
                    status !== "ready" ||
                    isStrokeAnimating ||
                    (totalStrokes > 0 && strokeStep >= totalStrokes)
                  }
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <StepForward size={16} aria-hidden="true" />
                  {t("prepTestMasteryWritingNextStroke")}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={status === "loading"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  {t("prepTestMasteryRestart")}
                </button>
              </>
            ) : null}

            {mode === "animation" ? (
              <>
                <button
                  type="button"
                  onClick={handlePlay}
                  disabled={status !== "ready"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <Play size={16} aria-hidden="true" />
                  {t("prepTestMasteryWritingPlay")}
                </button>
                <button
                  type="button"
                  onClick={isPaused ? handleResume : handlePause}
                  disabled={status !== "ready"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  {isPaused ? (
                    <Play size={16} aria-hidden="true" />
                  ) : (
                    <Pause size={16} aria-hidden="true" />
                  )}
                  {isPaused
                    ? t("prepTestMasteryWritingResume")
                    : t("prepTestMasteryWritingPause")}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={status === "loading"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  {t("prepTestMasteryRestart")}
                </button>
              </>
            ) : null}

            {mode === "test" ? (
              <button
                type="button"
                onClick={handleRestart}
                disabled={status === "loading"}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t("prepTestMasteryRestart")}
              </button>
            ) : null}
          </div>

          {mode === "stroke" ? (
            <div className="space-y-2">
              <p className="text-sm text-[var(--muted)]">
                {t("prepTestMasteryWritingStepCounter", {
                  step: Math.min(strokeStep, totalStrokes || strokeStep),
                  total: totalStrokes || "—",
                })}
              </p>
              {info?.strokeOrder?.length ? (
                <div>
                  <p className="text-xs font-medium text-[var(--muted)] mb-2">
                    {t("prepTestMasteryWritingStrokeNames")}
                  </p>
                  <ol className="flex flex-wrap gap-2">
                    {info.strokeOrder.map((name, index) => {
                      const stepNum = index + 1;
                      const isActive = stepNum === strokeStep;
                      const isComplete = stepNum < strokeStep;
                      return (
                        <li
                          key={`${stepNum}-${name}`}
                          className={`inline-flex min-h-8 items-center rounded-full border px-2.5 text-xs font-medium ${
                            isActive
                              ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                              : isComplete
                                ? "border-green-200 bg-green-50 text-green-700"
                                : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
                          }`}
                        >
                          <span className="mr-1 tabular-nums">{stepNum}.</span>
                          {name}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}
            </div>
          ) : null}

          {mode === "test" ? (
            <div
              className="rounded-xl bg-[var(--bg)] px-3 py-2 text-sm"
              aria-live="polite"
            >
              {testStatus?.status === "complete" ? (
                <p className="font-medium text-green-700">
                  {t("prepTestMasteryWritingTestComplete", {
                    count: testStatus.data.totalMistakes,
                  })}
                </p>
              ) : testStatus?.status === "correct" ? (
                <p className="font-medium text-green-700">
                  {t("prepTestMasteryWritingTestCorrect", {
                    count: testStatus.data.strokesRemaining ?? 0,
                  })}
                </p>
              ) : testStatus?.status === "mistake" ? (
                <p className="font-medium text-amber-700">
                  {t("prepTestMasteryWritingTestMistake", {
                    count: testStatus.data.totalMistakes,
                  })}
                </p>
              ) : (
                <p className="text-[var(--muted)]">
                  {t("prepTestMasteryWritingTestHint")}
                </p>
              )}
            </div>
          ) : null}

          <div className="border-t border-[var(--line)] pt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleDone}
                aria-pressed={selectedDone}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                  selectedDone
                    ? "border-green-300 bg-green-50 text-green-700"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                }`}
              >
                {selectedDone ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <Circle size={16} aria-hidden="true" />
                )}
                {selectedDone
                  ? t("prepTestMasteryWritingDone")
                  : t("prepTestMasteryWritingMarkDone")}
              </button>
              {saveStatus === "saved" && !isDirty ? (
                <span className="text-xs font-medium text-green-700">
                  {t("prepTestMasteryWritingSaved")}
                </span>
              ) : null}
              {saveStatus === "error" ? (
                <span className="text-xs font-medium text-red-600">
                  {t("prepTestMasteryWritingSaveFailed")}
                </span>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="hsk1-writing-note"
                  className="text-sm font-medium text-[var(--ink)]"
                >
                  {t("prepTestMasteryWritingNotes")}
                </label>
                {isDirty ? (
                  <span className="text-xs text-amber-700">
                    {t("prepTestMasteryWritingUnsavedChanges")}
                  </span>
                ) : null}
              </div>
              <textarea
                id="hsk1-writing-note"
                value={noteDraft}
                onChange={(e) => {
                  setNoteDraft(e.target.value);
                  if (saveStatus !== "idle") setSaveStatus("idle");
                }}
                placeholder={t("prepTestMasteryWritingNotesPlaceholder")}
                rows={3}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  disabled={!isDirty}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <Save size={15} aria-hidden="true" />
                  {t("prepTestMasteryWritingSave")}
                </button>
              </div>
            </div>
          </div>

          <div className="text-sm text-[var(--muted)] space-y-1">
            <p>
              <span className="font-medium text-[var(--ink)]">Pinyin:</span>{" "}
              {info?.pinyin || selected.pinyin}
            </p>
            <p>
              <span className="font-medium text-[var(--ink)]">
                {t("prepTestMasteryWritingStrokeCount")}:
              </span>{" "}
              {info?.strokeCount ?? "—"}
            </p>
            {info?.radical ? (
              <p>
                <span className="font-medium text-[var(--ink)]">
                  {t("prepTestMasteryWritingRadical")}:
                </span>{" "}
                {info.radical}
              </p>
            ) : null}
            {info?.structure ? (
              <p>
                <span className="font-medium text-[var(--ink)]">
                  {t("prepTestMasteryWritingStructure")}:
                </span>{" "}
                {info.structure}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-sm font-medium text-[var(--muted)]">
              {t("prepTestMasteryHsk1")} — {filtered.length} chars
            </p>
            <p className="text-xs font-medium text-[var(--muted)]">
              {t("prepTestMasteryWritingDoneCount", {
                done: doneCount.done,
                total: doneCount.total,
              })}
            </p>
          </div>

          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={t("prepTestMasteryWritingSearchPlaceholder")}
            className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />

          <div className="flex flex-wrap gap-2">
            {(["all", "not-done", "done"] as const).map((f) => {
              const active = doneFilter === f;
              const label =
                f === "all"
                  ? t("prepTestMasteryWritingFilterAll")
                  : f === "done"
                    ? t("prepTestMasteryWritingFilterDone")
                    : t("prepTestMasteryWritingFilterNotDone");
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setDoneFilter(f);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[520px] overflow-auto pr-1">
            {visible.map((item) => {
              const active =
                item.char === selected.char &&
                item.sourceWord === selected.sourceWord;
              const charDone = isDone(progress, item.char);
              return (
                <button
                  key={`${item.sourceWord}-${item.char}-${item.pinyin}`}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`relative min-h-11 rounded-xl border px-2 py-2 text-lg font-semibold transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                  }`}
                  aria-pressed={active}
                  aria-label={`${item.char} ${item.pinyin}${charDone ? " ✓" : ""}`}
                  title={`${item.pinyin} — ${item.meaningId}`}
                >
                  {item.char}
                  {charDone ? (
                    <span className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white">
                      <CheckCircle2 size={10} aria-hidden="true" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {visible.length < filtered.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="inline-flex min-h-10 items-center rounded-full border border-[var(--line)] px-4 text-sm font-medium hover:border-[var(--primary)]"
            >
              {t("prepTestMasteryWritingShowMore", {
                count: filtered.length - visible.length,
              })}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

"use client";

import { toWritingCharacters } from "@mandaozi/shared/playground/writing";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Save,
  StepForward,
  Volume2,
} from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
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
import type { Hsk1Word } from "../data/hsk1-required-words";
import {
  HSK1_REQUIRED_WORDS,
  HSK1_UNIQUE_CHARACTERS,
  HSK1_WORD_COUNT,
  type Hsk1UniqueCharacter,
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
type ListTab = "chars" | "words";

type Selection =
  | { kind: "char"; item: Hsk1UniqueCharacter }
  | { kind: "word"; item: Hsk1Word };

function modeLabelKey(mode: HanziWriterMode): string {
  if (mode === "stroke") return "prepTestMasteryWritingModeStroke";
  if (mode === "animation") return "prepTestMasteryWritingModeAnimation";
  return "prepTestMasteryWritingModeTest";
}

const DEFAULT_CHAR: Hsk1UniqueCharacter = HSK1_UNIQUE_CHARACTERS[0] ?? {
  char: "爱",
  pinyin: "ài",
  meaningEn: "love",
  meaningId: "cinta/suka",
};

const DEFAULT_SELECTION: Selection = { kind: "char", item: DEFAULT_CHAR };

function selectionText(selection: Selection): string {
  return selection.kind === "char" ? selection.item.char : selection.item.hanzi;
}

function selectionPinyin(selection: Selection): string {
  return selection.item.pinyin;
}

const SMALL_WRITER_STYLE = { length: 120, padding: 8 } as const;

function getExampleForChar(
  char: string,
): { hanzi: string; meaningId: string } | null {
  const exact = HSK1_REQUIRED_WORDS.find(
    (w) => w.hanzi === char && w.ex && w.exId,
  );
  const found =
    exact ??
    HSK1_REQUIRED_WORDS.find((w) => w.hanzi.includes(char) && w.ex && w.exId);
  if (!found?.ex || !found.exId) return null;
  return { hanzi: found.ex, meaningId: found.exId };
}

function getMeaningForChar(char: string): string {
  const found = HSK1_UNIQUE_CHARACTERS.find((c) => c.char === char);
  return found?.meaningId ?? "";
}

export function Hsk1WritingPage() {
  const t = useTranslation("dashboard");
  const [selection, setSelection] = useState<Selection>(DEFAULT_SELECTION);
  const [tab, setTab] = useState<ListTab>("chars");
  const [mode, setMode] = useState<HanziWriterMode>("stroke");
  const [isPaused, setIsPaused] = useState(false);
  const [strokeStep, setStrokeStep] = useState(0);
  const [isStrokeAnimating, setIsStrokeAnimating] = useState(false);

  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [doneFilter, setDoneFilter] = useState<DoneFilter>("all");

  const [progress, setProgress] = useState<WritingProgress>(createWritingProgress());
  const [noteDraft, setNoteDraft] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [speechOk, setSpeechOk] = useState(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const selectedText = selectionText(selection);
  const selectedPinyin = selectionPinyin(selection);
  const chars = useMemo(() => toWritingCharacters(selectedText), [selectedText]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeChar = chars[activeIndex] ?? selectedText;
  const activePinyin =
    chars.length > 1 ? (selectedPinyin.split(/\s+/)[activeIndex] ?? "") : selectedPinyin;
  const isSequential = chars.length > 1;
  const prevIndex = activeIndex - 1 >= 0 ? activeIndex - 1 : null;
  const nextIndex = activeIndex + 1 < chars.length ? activeIndex + 1 : null;
  const selectedMeaningId =
    selection.kind === "char" ? selection.item.meaningId : selection.item.idMeaning;
  const selectedMeaningEn =
    selection.kind === "char" ? selection.item.meaningEn : selection.item.en;

  useEffect(() => {
    setSpeechOk(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    const loaded = loadWritingProgress();
    progressRef.current = loaded;
    setProgress(loaded);
    setNoteDraft(getNote(loaded, selectionText(DEFAULT_SELECTION)));
  }, []);

  useEffect(() => {
    setNoteDraft(getNote(progressRef.current, selectedText));
    setSaveStatus("idle");
  }, [selectedText]);

  useEffect(() => {
    void selectedText;
    void mode;
    setActiveIndex(0);
    setIsPaused(false);
  }, [selectedText, mode]);

  useEffect(() => {
    void activeChar;
    void mode;
    setStrokeStep(0);
    setIsStrokeAnimating(false);
    setIsPaused(false);
  }, [activeChar, mode]);

  const { containerRef, status, error, info, testStatus, play, pause, resume, nextStroke, restart } =
    useHanziWriter({ char: activeChar, mode, style: SMALL_WRITER_STYLE });

  const totalStrokes = info?.strokeCount || info?.strokeOrder?.length || 0;
  const activeMeaning = getMeaningForChar(activeChar) || selectedMeaningId;
  const activeExample = getExampleForChar(activeChar);

  const handlePlay = () => {
    play();
    setIsPaused(false);
  };
  const handlePause = () => {
    pause();
    setIsPaused(true);
  };
  const handleResume = () => {
    resume();
    setIsPaused(false);
  };
  const handleRestart = () => {
    restart();
    setStrokeStep(0);
    setIsStrokeAnimating(false);
    setIsPaused(false);
  };
  const handleNextStroke = () => {
    if (isStrokeAnimating) return;
    if (totalStrokes > 0 && strokeStep >= totalStrokes) return;
    setIsStrokeAnimating(true);
    nextStroke(() => {
      setStrokeStep((s) => s + 1);
      setIsStrokeAnimating(false);
    });
  };
  const handleModeChange = (nextMode: HanziWriterMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setIsPaused(false);
  };
  const handleSpeak = useCallback(() => {
    speakChinese(selectedText);
  }, [selectedText]);

  const handleSaveNote = useCallback(() => {
    const next = setNote(progressRef.current, selectedText, noteDraft);
    const result = saveWritingProgress(next);
    if (result.ok) {
      setProgress(next);
      setSaveStatus("saved");
    } else {
      setSaveStatus("error");
    }
  }, [selectedText, noteDraft]);

  const handleToggleDone = useCallback(() => {
    const next = toggleDone(progressRef.current, selectedText);
    const result = saveWritingProgress(next);
    if (result.ok) {
      setProgress(next);
    } else {
      setSaveStatus("error");
    }
  }, [selectedText]);

  const handleSelectChar = useCallback((item: Hsk1UniqueCharacter) => {
    setSelection({ kind: "char", item });
  }, []);

  const handleSelectWord = useCallback((item: Hsk1Word) => {
    setSelection({ kind: "word", item });
  }, []);

  const filteredChars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HSK1_UNIQUE_CHARACTERS.filter((c) => {
      const matchesQuery =
        !q ||
        c.char.includes(q) ||
        c.pinyin.toLowerCase().includes(q) ||
        c.meaningEn.toLowerCase().includes(q) ||
        c.meaningId.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (doneFilter === "done") return isDone(progress, c.char);
      if (doneFilter === "not-done") return !isDone(progress, c.char);
      return true;
    });
  }, [query, doneFilter, progress]);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HSK1_REQUIRED_WORDS.filter((w) => {
      const matchesQuery =
        !q ||
        w.hanzi.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.idMeaning.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (doneFilter === "done") return isDone(progress, w.hanzi);
      if (doneFilter === "not-done") return !isDone(progress, w.hanzi);
      return true;
    });
  }, [query, doneFilter, progress]);

  const activeList = tab === "chars" ? filteredChars : filteredWords;
  const visible = activeList.slice(0, visibleCount);
  const charDoneCount = countDone(progress, HSK1_UNIQUE_CHARACTERS.map((c) => c.char));
  const wordDoneCount = countDone(progress, HSK1_REQUIRED_WORDS.map((w) => w.hanzi));
  const selectedDone = isDone(progress, selectedText);
  const savedNote = getNote(progress, selectedText);
  const isDirty = noteDraft !== savedNote;

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/prep-test-mastery"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("backToDashboard")}
        </Link>
        <p className="mt-3 text-sm text-[var(--muted)]">{t("prepTestMastery")}</p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryWritingTitle")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryWritingDesc")}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          HSK 3.0 Level 1 · {HSK1_WORD_COUNT} words · {HSK1_UNIQUE_CHARACTERS.length} chars ·{" "}
          {t("prepTestMasteryWritingDoneCount", { done: charDoneCount.done, total: charDoneCount.total })}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryMeaning")}</p>
              <p className="text-base font-semibold text-[var(--ink)]">
                {selectedMeaningId}{" "}
                <span className="text-[var(--muted)] font-normal">({selectedMeaningEn})</span>
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Pinyin: <span className="text-[var(--ink)]">{selectedPinyin}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-semibold text-[var(--ink)] ${activeChar.length > 1 ? "text-3xl" : "text-5xl"}`}>
                {activeChar}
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
            <legend className="sr-only">{t("prepTestMasteryWritingModeStroke")}</legend>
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

          {isSequential ? (
            <div className="flex items-center justify-between gap-2 text-sm">
              <p className="text-[var(--muted)]">
                {t("prepTestMasteryWritingCharProgress", { current: activeIndex + 1, total: chars.length })}
              </p>
              <p className="font-medium text-[var(--ink)]">
                <span className="text-base">{activeChar}</span>
                {activePinyin ? <span className="ml-2 font-normal text-[var(--muted)]">{activePinyin}</span> : null}
              </p>
            </div>
          ) : null}

          <div className="flex items-center justify-center gap-2">
            {isSequential ? (
              <button
                type="button"
                onClick={() => prevIndex !== null && setActiveIndex(prevIndex)}
                disabled={prevIndex === null}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] disabled:opacity-40"
                aria-label={t("prepTestMasteryWritingPrevChar")}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            ) : null}

            <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              {status === "error" ? (
                <p className="text-sm text-red-600">{error ?? "Error"}</p>
              ) : (
                <div ref={containerRef} className="flex items-center justify-center" aria-label={activeChar} role="img" />
              )}
            </div>

            {isSequential ? (
              <button
                type="button"
                onClick={() => nextIndex !== null && setActiveIndex(nextIndex)}
                disabled={nextIndex === null}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] disabled:opacity-40"
                aria-label={t("prepTestMasteryWritingNextChar")}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="space-y-1 text-sm">
            <p className="text-[var(--muted)]">
              <span className="font-medium text-[var(--ink)]">Arti karakter:</span> {activeMeaning || "—"}
            </p>
            {activeExample ? (
              <div className="rounded-lg bg-[var(--bg)] px-3 py-2 text-sm">
                <p className="font-medium text-[var(--ink)]">{activeExample.hanzi}</p>
                <p className="text-[var(--muted)]">{activeExample.meaningId}</p>
              </div>
            ) : null}
          </div>

          {status === "loading" ? <p className="text-sm text-[var(--muted)]">Loading...</p> : null}

          <div className="flex flex-wrap gap-2">
            {mode === "stroke" ? (
              <>
                <button
                  type="button"
                  onClick={handleNextStroke}
                  disabled={status !== "ready" || isStrokeAnimating || (totalStrokes > 0 && strokeStep >= totalStrokes)}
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
                <button type="button" onClick={handlePlay} disabled={status !== "ready"} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50">
                  <Play size={16} aria-hidden="true" />
                  {t("prepTestMasteryWritingPlay")}
                </button>
                <button type="button" onClick={isPaused ? handleResume : handlePause} disabled={status !== "ready"} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50">
                  {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                  {isPaused ? t("prepTestMasteryWritingResume") : t("prepTestMasteryWritingPause")}
                </button>
                <button type="button" onClick={handleRestart} disabled={status === "loading"} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50">
                  <RotateCcw size={16} aria-hidden="true" />
                  {t("prepTestMasteryRestart")}
                </button>
              </>
            ) : null}

            {mode === "test" ? (
              <button type="button" onClick={handleRestart} disabled={status === "loading"} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50">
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
              {totalStrokes > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: totalStrokes }, (_, index) => {
                    const stepNum = index + 1;
                    const isActive = stepNum === strokeStep;
                    const isComplete = stepNum < strokeStep;
                    return (
                      <div
                        key={stepNum}
                        className={`flex min-h-10 items-center justify-center rounded-lg border text-sm font-semibold ${
                          isActive
                            ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                            : isComplete
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {stepNum}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {mode === "test" ? (
            <div className="rounded-xl bg-[var(--bg)] px-3 py-2 text-sm" aria-live="polite">
              {testStatus?.status === "complete" ? (
                <p className="font-medium text-green-700">
                  {t("prepTestMasteryWritingTestComplete", { count: testStatus.data.totalMistakes })}
                </p>
              ) : testStatus?.status === "correct" ? (
                <p className="font-medium text-green-700">
                  {t("prepTestMasteryWritingTestCorrect", { count: testStatus.data.strokesRemaining ?? 0 })}
                </p>
              ) : testStatus?.status === "mistake" ? (
                <p className="font-medium text-amber-700">
                  {t("prepTestMasteryWritingTestMistake", { count: testStatus.data.totalMistakes })}
                </p>
              ) : (
                <p className="text-[var(--muted)]">{t("prepTestMasteryWritingTestHint")}</p>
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
                {selectedDone ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                {selectedDone ? t("prepTestMasteryWritingDone") : t("prepTestMasteryWritingMarkDone")}
              </button>
              {saveStatus === "saved" && !isDirty ? (
                <span className="text-xs font-medium text-green-700">{t("prepTestMasteryWritingSaved")}</span>
              ) : null}
              {saveStatus === "error" ? (
                <span className="text-xs font-medium text-red-600">{t("prepTestMasteryWritingSaveFailed")}</span>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hsk1-writing-note" className="text-sm font-medium text-[var(--ink)]">
                  {t("prepTestMasteryWritingNotes")}
                </label>
                {isDirty ? <span className="text-xs text-amber-700">{t("prepTestMasteryWritingUnsavedChanges")}</span> : null}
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
            <p><span className="font-medium text-[var(--ink)]">Pinyin:</span> {info?.pinyin || activePinyin || selectedPinyin}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={tab === "chars"}
                onClick={() => { setTab("chars"); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-semibold transition ${
                  tab === "chars"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)]"
                }`}
              >
                {t("prepTestMasteryWritingTabChars")} ({HSK1_UNIQUE_CHARACTERS.length})
              </button>
              <button
                type="button"
                aria-pressed={tab === "words"}
                onClick={() => { setTab("words"); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-semibold transition ${
                  tab === "words"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)]"
                }`}
              >
                {t("prepTestMasteryWritingTabWords")} ({HSK1_REQUIRED_WORDS.length})
              </button>
            </div>
            <p className="text-xs text-[var(--muted)]">
              {t("prepTestMasteryWritingDoneCount", {
                done: tab === "chars" ? charDoneCount.done : wordDoneCount.done,
                total: tab === "chars" ? charDoneCount.total : wordDoneCount.total,
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder={t("prepTestMasteryWritingSearchPlaceholder")}
              className="min-h-10 flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            />
            <select
              value={doneFilter}
              onChange={(e) => { setDoneFilter(e.target.value as DoneFilter); setVisibleCount(PAGE_SIZE); }}
              className="min-h-10 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              aria-label={t("prepTestMasteryWritingFilterLabel")}
            >
              <option value="all">{t("prepTestMasteryWritingFilterAll")}</option>
              <option value="done">{t("prepTestMasteryWritingFilterDone")}</option>
              <option value="not-done">{t("prepTestMasteryWritingFilterNotDone")}</option>
            </select>
          </div>

          {tab === "chars" ? (
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[520px] overflow-auto pr-1">
              {filteredChars.slice(0, visibleCount).map((item) => {
                const active = selection.kind === "char" && selection.item.char === item.char;
                const done = isDone(progress, item.char);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => handleSelectChar(item)}
                    aria-pressed={active}
                    title={`${item.pinyin} · ${item.meaningId}`}
                    className={`relative min-h-11 rounded-lg border px-1 py-2 text-center transition ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <span className="block text-lg font-semibold leading-none">{item.char}</span>
                    {done ? <CheckCircle2 size={10} aria-hidden="true" className="absolute right-1 top-1 text-green-600" /> : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-[520px] overflow-auto pr-1">
              {filteredWords.slice(0, visibleCount).map((item) => {
                const active = selection.kind === "word" && selection.item.id === item.id;
                const done = isDone(progress, item.hanzi);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectWord(item)}
                    aria-pressed={active}
                    title={`${item.pinyin} · ${item.idMeaning}`}
                    className={`relative min-h-11 rounded-lg border px-1 py-2 text-center transition ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <span className="block text-sm font-semibold leading-tight">{item.hanzi}</span>
                    {done ? <CheckCircle2 size={10} aria-hidden="true" className="absolute right-1 top-1 text-green-600" /> : null}
                  </button>
                );
              })}
            </div>
          )}

          {visible.length < activeList.length ? (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex min-h-10 items-center rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
              >
                {t("prepTestMasteryLoadMore", { count: activeList.length - visible.length })}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

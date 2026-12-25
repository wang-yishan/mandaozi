"use client";

import { toWritingCharacters } from "@mandaozi/shared/playground/writing";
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

type CharWriterTileHandle = {
  play: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
};

type CharWriterTileProps = {
  char: string;
  pinyin: string;
  mode: HanziWriterMode;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const CharWriterTile = forwardRef<CharWriterTileHandle, CharWriterTileProps>(
  function CharWriterTile({ char, pinyin, mode, t }, ref) {
    const [isStrokeAnimating, setIsStrokeAnimating] = useState(false);
    const [strokeStep, setStrokeStep] = useState(0);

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
    } = useHanziWriter({ char, mode, style: SMALL_WRITER_STYLE });

    useEffect(() => {
      setStrokeStep(0);
      setIsStrokeAnimating(false);
    }, [char, mode]);

    useImperativeHandle(
      ref,
      () => ({ play, pause, resume, restart }),
      [play, pause, resume, restart],
    );

    const totalStrokes = info?.strokeCount || info?.strokeOrder?.length || 0;
    const example = useMemo(() => getExampleForChar(char), [char]);
    const meaning = useMemo(() => getMeaningForChar(char), [char]);

    const handleNextStroke = () => {
      if (isStrokeAnimating) return;
      if (totalStrokes > 0 && strokeStep >= totalStrokes) return;
      setIsStrokeAnimating(true);
      nextStroke(() => {
        setStrokeStep((s) => s + 1);
        setIsStrokeAnimating(false);
      });
    };

    const handleRestart = () => {
      restart();
      setStrokeStep(0);
      setIsStrokeAnimating(false);
    };

    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2 space-y-2">
        <div className="space-y-0.5">
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-sm font-semibold text-[var(--ink)]">{char}</p>
            {pinyin ? (
              <p className="text-[11px] text-[var(--muted)] truncate">{pinyin}</p>
            ) : null}
          </div>
          {meaning ? (
            <p className="text-[11px] text-[var(--muted)] truncate">{meaning}</p>
          ) : null}
        </div>

        <div className="flex min-h-[140px] items-center justify-center rounded-lg border border-[var(--line)] bg-white/60 p-1">
          {status === "error" ? (
            <p className="text-xs text-red-600 text-center">{error ?? "Error"}</p>
          ) : (
            <div
              ref={containerRef}
              className="flex items-center justify-center"
              aria-label={char}
              role="img"
            />
          )}
        </div>

        {example ? (
          <div className="rounded-md bg-[var(--surface)] px-2 py-1.5 text-[11px] leading-snug">
            <p className="text-[var(--ink)]">{example.hanzi}</p>
            <p className="text-[var(--muted)]">{example.meaningId}</p>
          </div>
        ) : null}

        {status === "loading" ? (
          <p className="text-[11px] text-[var(--muted)]">Loading...</p>
        ) : null}

        {mode === "stroke" ? (
          <div className="space-y-1.5">
            <p className="text-[11px] text-[var(--muted)]">
              {t("prepTestMasteryWritingStepCounter", {
                step: Math.min(strokeStep, totalStrokes || strokeStep),
                total: totalStrokes || "—",
              })}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleNextStroke}
                disabled={
                  status !== "ready" ||
                  isStrokeAnimating ||
                  (totalStrokes > 0 && strokeStep >= totalStrokes)
                }
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
              >
                <StepForward size={13} aria-hidden="true" />
                {t("prepTestMasteryWritingNextStroke")}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                disabled={status === "loading"}
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
                aria-label={t("prepTestMasteryRestart")}
              >
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {mode === "test" ? (
          <div className="space-y-1.5">
            <div className="rounded-lg bg-[var(--surface)] px-2 py-1.5 text-[11px]" aria-live="polite">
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
            <button
              type="button"
              onClick={handleRestart}
              disabled={status === "loading"}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
            >
              <RotateCcw size={13} aria-hidden="true" />
              {t("prepTestMasteryRestart")}
            </button>
          </div>
        ) : null}
      </div>
    );
  },
);

export function Hsk1WritingPage() {
  const t = useTranslation("dashboard");
  const [selection, setSelection] = useState<Selection>(DEFAULT_SELECTION);
  const [tab, setTab] = useState<ListTab>("chars");
  const [mode, setMode] = useState<HanziWriterMode>("stroke");
  const [isPaused, setIsPaused] = useState(false);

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
  const tileRefs = useRef<Map<string, CharWriterTileHandle | null>>(new Map());

  const selectedText = selectionText(selection);
  const selectedPinyin = selectionPinyin(selection);
  const chars = useMemo(
    () => toWritingCharacters(selectedText),
    [selectedText],
  );
  const charPinyins = useMemo(() => {
    const parts = selectedPinyin.trim().split(/\s+/).filter(Boolean);
    return chars.map((_, i) => parts[i] ?? (parts.length === 1 ? selectedPinyin : ""));
  }, [chars, selectedPinyin]);
  const selectedMeaningId =
    selection.kind === "char"
      ? selection.item.meaningId
      : selection.item.idMeaning;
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
    // Reset animation pause state when selection or mode changes.
    void selectedText;
    void mode;
    setIsPaused(false);
  }, [selectedText, mode]);

  const forEachTile = (fn: (handle: CharWriterTileHandle) => void) => {
    tileRefs.current.forEach((handle) => {
      if (handle) fn(handle);
    });
  };

  const handlePlayAll = () => {
    forEachTile((h) => h.play());
    setIsPaused(false);
  };

  const handlePauseAll = () => {
    forEachTile((h) => h.pause());
    setIsPaused(true);
  };

  const handleResumeAll = () => {
    forEachTile((h) => h.resume());
    setIsPaused(false);
  };

  const handleRestartAll = () => {
    forEachTile((h) => h.restart());
    setIsPaused(false);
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
  const charDoneCount = countDone(
    progress,
    HSK1_UNIQUE_CHARACTERS.map((c) => c.char),
  );
  const wordDoneCount = countDone(
    progress,
    HSK1_REQUIRED_WORDS.map((w) => w.hanzi),
  );
  const selectedDone = isDone(progress, selectedText);
  const savedNote = getNote(progress, selectedText);
  const isDirty = noteDraft !== savedNote;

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
          {HSK1_UNIQUE_CHARACTERS.length} chars ·{" "}
          {t("prepTestMasteryWritingDoneCount", {
            done: charDoneCount.done,
            total: charDoneCount.total,
          })}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">
                {t("prepTestMasteryMeaning")}
              </p>
              <p className="text-base font-semibold text-[var(--ink)]">
                {selectedMeaningId}{" "}
                <span className="text-[var(--muted)] font-normal">
                  ({selectedMeaningEn})
                </span>
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Pinyin:{" "}
                <span className="text-[var(--ink)]">{selectedPinyin}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`font-semibold text-[var(--ink)] ${
                  selectedText.length > 1 ? "text-3xl" : "text-5xl"
                }`}
              >
                {selectedText}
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

          {mode === "animation" ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePlayAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
              >
                <Play size={16} aria-hidden="true" />
                {t("prepTestMasteryWritingPlay")}
              </button>
              <button
                type="button"
                onClick={isPaused ? handleResumeAll : handlePauseAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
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
                onClick={handleRestartAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t("prepTestMasteryRestart")}
              </button>
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-3">
            {chars.map((char, index) => {
              const key = `${selectedText}-${index}-${char}`;
              return (
                <CharWriterTile
                  key={key}
                  ref={(handle) => {
                    if (handle) {
                      tileRefs.current.set(key, handle);
                    } else {
                      tileRefs.current.delete(key);
                    }
                  }}
                  char={char}
                  pinyin={charPinyins[index] ?? ""}
                  mode={mode}
                  t={t}
                />
              );
            })}
          </div>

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
              {selectedPinyin}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={tab === "chars"}
                onClick={() => {
                  setTab("chars");
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-semibold transition ${
                  tab === "chars"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)]"
                }`}
              >
                {t("prepTestMasteryWritingTabChars")} (
                {HSK1_UNIQUE_CHARACTERS.length})
              </button>
              <button
                type="button"
                aria-pressed={tab === "words"}
                onClick={() => {
                  setTab("words");
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-semibold transition ${
                  tab === "words"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)]"
                }`}
              >
                {t("prepTestMasteryWritingTabWords")} (
                {HSK1_REQUIRED_WORDS.length})
              </button>
            </div>
            <p className="text-xs font-medium text-[var(--muted)]">
              {t("prepTestMasteryWritingDoneCount", {
                done: tab === "chars" ? charDoneCount.done : wordDoneCount.done,
                total:
                  tab === "chars" ? charDoneCount.total : wordDoneCount.total,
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

          {tab === "chars" ? (
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[520px] overflow-auto pr-1">
              {(visible as Hsk1UniqueCharacter[]).map((item) => {
                const active =
                  selection.kind === "char" &&
                  selection.item.char === item.char;
                const charDone = isDone(progress, item.char);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => handleSelectChar(item)}
                    className={`relative min-h-11 rounded-xl border px-2 py-2 text-lg font-semibold transition ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                    }`}
                    aria-pressed={active}
                    aria-label={`${item.char}${charDone ? " ✓" : ""}`}
                    title={item.pinyin}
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
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-[520px] overflow-auto pr-1">
              {(visible as Hsk1Word[]).map((item) => {
                const active =
                  selection.kind === "word" &&
                  selection.item.hanzi === item.hanzi;
                const wordDone = isDone(progress, item.hanzi);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectWord(item)}
                    className={`relative min-h-11 rounded-xl border px-2 py-2 text-base font-semibold transition text-left ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                    }`}
                    aria-pressed={active}
                    aria-label={`${item.hanzi} ${item.pinyin}${wordDone ? " ✓" : ""}`}
                    title={`${item.pinyin} — ${item.idMeaning}`}
                  >
                    <span className="block text-lg leading-tight">
                      {item.hanzi}
                    </span>
                    <span
                      className={`block text-[11px] font-normal leading-tight mt-0.5 ${
                        active
                          ? "text-[var(--primary)]/80"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      {item.pinyin}
                    </span>
                    {wordDone ? (
                      <span className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white">
                        <CheckCircle2 size={10} aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}

          {visible.length < activeList.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="inline-flex min-h-10 items-center rounded-full border border-[var(--line)] px-4 text-sm font-medium hover:border-[var(--primary)]"
            >
              {t("prepTestMasteryWritingShowMore", {
                count: activeList.length - visible.length,
              })}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

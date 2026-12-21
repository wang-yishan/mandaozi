"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { getHanziService } from "@/lib/hanzi";
import {
  buildReadingQuestions,
  getHsk1BatchCount,
  HSK1_EXERCISE_BATCH_SIZE,
} from "../data/hsk1-exercises";
import { HSK1_WORD_COUNT } from "../data/hsk1-required-words";
import {
  answerReading,
  createReadingState,
  currentReadingQuestion,
  isReadingAnswered,
  isReadingComplete,
  nextReading,
  readingScore,
} from "../lib/reading";

export function Hsk1ReadingPage() {
  const t = useTranslation("dashboard");
  const locale = useLocale();
  const lang = locale === "en" ? "en" : "id";

  const [seed, setSeed] = useState(1);
  const [batchIndex, setBatchIndex] = useState(0);
  const [state, setState] = useState(createReadingState());
  const [showPinyin, setShowPinyin] = useState(false);
  const [pinyinMap, setPinyinMap] = useState<Record<string, string>>({});

  const batchCount = getHsk1BatchCount();
  const questions = useMemo(() => buildReadingQuestions(seed, lang, batchIndex), [seed, lang, batchIndex]);
  const current = currentReadingQuestion(questions, state);
  const answered = isReadingAnswered(state);
  const complete = isReadingComplete(state, questions.length);
  const score = readingScore(state);
  const rangeStart = batchIndex * HSK1_EXERCISE_BATCH_SIZE + 1;
  const rangeEnd = Math.min((batchIndex + 1) * HSK1_EXERCISE_BATCH_SIZE, HSK1_WORD_COUNT);

  useEffect(() => {
    let cancelled = false;
    const hanziPrompts = questions.filter((q) => q.kind === "word-meaning").map((q) => q.prompt);
    void (async () => {
      const service = getHanziService();
      const entries = await Promise.all(
        hanziPrompts.map(async (text) => {
          try {
            const parts = await service.spell(text);
            const joined = parts
              .map((p, i) => (p ? p : Array.from(text)[i] ?? ""))
              .join(" ")
              .replace(/\s+/g, " ")
              .trim();
            return [text, joined] as const;
          } catch {
            return [text, ""] as const;
          }
        }),
      );
      if (cancelled) return;
      setPinyinMap((prev) => {
        const next = { ...prev };
        for (const [k, v] of entries) next[k] = v;
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [questions]);

  const resetRound = (nextBatch = batchIndex, nextSeed = seed) => {
    setBatchIndex(nextBatch);
    setSeed(nextSeed);
    setState(createReadingState());
  };

  const handleSelect = (value: string) => {
    if (!current || answered) return;
    setState((s) => answerReading(s, current, value));
  };

  const handleNext = () => setState((s) => nextReading(s));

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
          {t("prepTestMasteryHsk1")} · {t("prepTestMasteryReading")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryReading")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryReadingDesc")}</p>
        <p className="mt-2 text-xs font-medium text-[var(--muted)]">
          HSK 3.0 Level 1 · {HSK1_WORD_COUNT} words
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-[var(--ink)]">
            {t("prepTestMasteryQuestion")}: {Math.min(state.index + 1, questions.length)}/{questions.length}
          </span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-[var(--ink)]">
            {t("prepTestMasteryScore")}: {score.correct}/{score.total}
          </span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-[var(--ink)]">
            {rangeStart}-{rangeEnd} / {HSK1_WORD_COUNT}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
          >
            {showPinyin ? t("prepTestMasteryHidePinyin") : t("prepTestMasteryShowPinyin")}
          </button>
          <button
            type="button"
            onClick={() => resetRound(batchIndex, seed + 1)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
          >
            <RotateCcw size={16} aria-hidden="true" />
            {t("prepTestMasteryNewRound")}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => resetRound(Math.max(0, batchIndex - 1), seed)}
          disabled={batchIndex === 0}
          className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[var(--line)] px-3 text-sm font-medium disabled:opacity-40"
        >
          <ChevronLeft size={16} aria-hidden="true" /> Prev
        </button>
        <span className="text-sm text-[var(--muted)]">Batch {batchIndex + 1} / {batchCount}</span>
        <button
          type="button"
          onClick={() => resetRound(Math.min(batchCount - 1, batchIndex + 1), seed)}
          disabled={batchIndex >= batchCount - 1}
          className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[var(--line)] px-3 text-sm font-medium disabled:opacity-40"
        >
          Next <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      {complete ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-center space-y-3">
          <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryExamResult")}</p>
          <p className="text-4xl font-black text-[var(--ink)]">
            {score.correct} / {questions.length}
          </p>
          <p className="text-sm text-[var(--muted)]">Words {rangeStart}-{rangeEnd}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => resetRound(batchIndex, seed + 1)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
            >
              {t("prepTestMasteryNewRound")}
            </button>
            {batchIndex < batchCount - 1 ? (
              <button
                type="button"
                onClick={() => resetRound(batchIndex + 1, seed)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-5 text-sm font-bold"
              >
                Next batch <ChevronRight size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : current ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              {current.kind === "word-meaning"
                ? (lang === "en" ? "Choose the meaning" : "Pilih arti yang tepat")
                : (lang === "en" ? "Choose the matching hanzi" : "Pilih hanzi yang cocok")}
            </p>
            <p className="text-3xl font-black text-[var(--ink)] leading-snug">{current.prompt}</p>
            {showPinyin && current.promptPinyin ? (
              <p className="text-sm text-[var(--primary)]">{current.promptPinyin}</p>
            ) : null}
            {showPinyin && pinyinMap[current.prompt] && !current.promptPinyin ? (
              <p className="text-sm text-[var(--primary)]">{pinyinMap[current.prompt]}</p>
            ) : null}
          </div>

          <div className="grid gap-3">
            {current.options.map((opt) => {
              const isSelected = state.selectedValue === opt.value;
              const isCorrectOption = opt.value === current.correctAnswer;
              let cls = "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--primary)]";
              if (answered && isCorrectOption) cls = "border-emerald-500 bg-emerald-500/10";
              else if (answered && isSelected && !isCorrectOption) cls = "border-red-500 bg-red-500/10";
              else if (answered) cls = "border-[var(--line)] bg-[var(--bg)] opacity-60";
              return (
                <button
                  key={opt.value + opt.label}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelect(opt.value)}
                  className={`min-h-[52px] rounded-xl border px-4 py-3 text-left font-medium text-[var(--ink)] transition ${cls}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {answered ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3">
              <div>
                <p className={`text-sm font-bold ${state.selectedValue === current.correctAnswer ? "text-emerald-600" : "text-red-600"}`}>
                  {state.selectedValue === current.correctAnswer ? t("prepTestMasteryCorrect") : t("prepTestMasteryIncorrect")}
                </p>
                <p className="text-sm text-[var(--muted)]">
                  {t("prepTestMasteryCorrectAnswer")}: {current.answerLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-11 items-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
              >
                {t("prepTestMasteryNext")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

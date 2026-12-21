"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import {
  buildListeningQuestions,
  getHsk1BatchCount,
  HSK1_EXERCISE_BATCH_SIZE,
} from "../data/hsk1-exercises";
import { HSK1_WORD_COUNT } from "../data/hsk1-required-words";
import {
  answerListening,
  createListeningState,
  currentListeningQuestion,
  isListeningAnswered,
  isListeningComplete,
  listeningScore,
  nextListening,
} from "../lib/listening";
import { isSpeechSupported, speakChinese, stopSpeech } from "../adapters/speech.web";

export function Hsk1ListeningPage() {
  const t = useTranslation("dashboard");
  const [seed, setSeed] = useState(1);
  const [batchIndex, setBatchIndex] = useState(0);
  const [state, setState] = useState(createListeningState());
  const [speechOk, setSpeechOk] = useState(false);

  const batchCount = getHsk1BatchCount();
  const questions = useMemo(() => buildListeningQuestions(seed, batchIndex), [seed, batchIndex]);
  const current = currentListeningQuestion(questions, state);
  const answered = isListeningAnswered(state);
  const complete = isListeningComplete(state, questions.length);
  const score = listeningScore(state);

  const rangeStart = batchIndex * HSK1_EXERCISE_BATCH_SIZE + 1;
  const rangeEnd = Math.min((batchIndex + 1) * HSK1_EXERCISE_BATCH_SIZE, HSK1_WORD_COUNT);

  useEffect(() => {
    setSpeechOk(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  const play = useCallback(() => {
    if (!current) return;
    const ok = speakChinese(current.hanzi);
    if (!ok) setSpeechOk(isSpeechSupported());
  }, [current]);

  useEffect(() => {
    if (!current || complete) return;
    const ok = speakChinese(current.hanzi);
    if (!ok) setSpeechOk(isSpeechSupported());
  }, [current, complete]);

  const resetRound = (nextBatch = batchIndex, nextSeed = seed) => {
    stopSpeech();
    setBatchIndex(nextBatch);
    setSeed(nextSeed);
    setState(createListeningState());
  };

  const handleSelect = (hanzi: string) => {
    if (!current || answered) return;
    setState((s) => answerListening(s, current, hanzi));
  };

  const handleNext = () => {
    stopSpeech();
    setState((s) => nextListening(s));
  };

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
          {t("prepTestMasteryHsk1")} · {t("prepTestMasteryListening")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryListening")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryListeningDesc")}</p>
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
        <button
          type="button"
          onClick={() => resetRound(batchIndex, seed + 1)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
        >
          <RotateCcw size={16} aria-hidden="true" />
          {t("prepTestMasteryNewRound")}
        </button>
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
        <span className="text-sm text-[var(--muted)]">
          Batch {batchIndex + 1} / {batchCount}
        </span>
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
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryListeningDesc")}</p>
            <button
              type="button"
              onClick={play}
              className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-sm hover:opacity-95"
              aria-label={t("prepTestMasteryPlayAudio")}
            >
              <Volume2 size={28} aria-hidden="true" />
            </button>
            <p className="text-xs text-[var(--muted)]">
              {speechOk ? t("prepTestMasteryReplay") : t("prepTestMasteryNoAudio")}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isSelected = state.selectedHanzi === opt.hanzi;
              const isCorrectOption = opt.hanzi === current.hanzi;
              let cls = "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--primary)]";
              if (answered && isCorrectOption) cls = "border-emerald-500 bg-emerald-500/10";
              else if (answered && isSelected && !isCorrectOption) cls = "border-red-500 bg-red-500/10";
              else if (answered) cls = "border-[var(--line)] bg-[var(--bg)] opacity-60";
              return (
                <button
                  key={opt.hanzi}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelect(opt.hanzi)}
                  className={`min-h-[56px] rounded-xl border px-4 py-3 text-left transition ${cls}`}
                >
                  <div className="font-semibold text-[var(--ink)]">{opt.meaningId}</div>
                  <div className="text-sm text-[var(--muted)]">{opt.meaningEn}</div>
                </button>
              );
            })}
          </div>

          {answered ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3">
              <div>
                <p className={`text-sm font-bold ${state.selectedHanzi === current.hanzi ? "text-emerald-600" : "text-red-600"}`}>
                  {state.selectedHanzi === current.hanzi ? t("prepTestMasteryCorrect") : t("prepTestMasteryIncorrect")}
                </p>
                <p className="text-sm text-[var(--muted)]">
                  {current.hanzi} · {current.pinyin} — {current.correctMeaningId}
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

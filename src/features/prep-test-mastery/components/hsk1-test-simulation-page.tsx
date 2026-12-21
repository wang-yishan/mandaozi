"use client";

import { ArrowLeft, Clock3, RotateCcw, Volume2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import {
  buildHsk1MockExam,
  HSK1_EXAM_DURATION_SECONDS,
  type Hsk1ExamQuestion,
} from "../data/hsk1-mock-exam";
import {
  answerExam,
  createExamState,
  examAnsweredCount,
  examScorePercent,
  examSectionScore,
  formatDuration,
  startExam,
  submitExam,
  tickExam,
} from "../lib/exam";
import { useExamTimer } from "../hooks/use-exam-timer";
import { isSpeechSupported, speakChinese } from "../adapters/speech.web";

const SECTION_ORDER: Hsk1ExamQuestion["section"][] = [
  "listening",
  "reading",
  "writing",
];

function sectionLabel(
  section: Hsk1ExamQuestion["section"],
  t: (key: string) => string,
) {
  if (section === "listening") return t("prepTestMasteryExamSectionListening");
  if (section === "reading") return t("prepTestMasteryExamSectionReading");
  return t("prepTestMasteryExamSectionWriting");
}

export function Hsk1TestSimulationPage() {
  const t = useTranslation("dashboard");
  const locale = useLocale();
  const lang = locale === "en" ? "en" : "id";

  const [seed, setSeed] = useState(1);
  const [state, setState] = useState(() => createExamState(HSK1_EXAM_DURATION_SECONDS));
  const questions = useMemo(() => buildHsk1MockExam(seed, lang), [seed, lang]);

  const tick = useCallback(() => {
    setState((s) => tickExam(s));
  }, []);
  useExamTimer(state, tick);

  const handleStart = () => {
    setState((s) => startExam(s, HSK1_EXAM_DURATION_SECONDS));
  };

  const handleAnswer = (questionId: string, optionId: string) => {
    setState((s) => answerExam(s, questionId, optionId));
  };

  const handleSubmit = () => {
    setState((s) => submitExam(s));
  };

  const handleRetry = () => {
    setSeed((n) => n + 1);
    setState(createExamState(HSK1_EXAM_DURATION_SECONDS));
  };

  const handleSpeak = (text: string) => {
    if (!isSpeechSupported()) return;
    speakChinese(text);
  };

  const total = questions.length;
  const answeredCount = examAnsweredCount(state);
  const score = examScorePercent(questions, state);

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
          {t("prepTestMasteryHsk1")} · {t("prepTestMasteryTestSimulation")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryExamTitle")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryExamDesc")}</p>
      </div>

      {state.status === "idle" ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4 max-w-xl">
          <div className="flex items-center gap-3 text-[var(--ink)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
              <Clock3 size={24} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryExamDuration")}</p>
              <p className="text-lg font-black">{t("prepTestMasteryExamMinutes", { count: Math.round(HSK1_EXAM_DURATION_SECONDS / 60) })}</p>
            </div>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {total} {t("prepTestMasteryQuestion").toLowerCase()} · Listening / Reading / Writing
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white"
          >
            {t("prepTestMasteryExamStart")}
          </button>
        </div>
      ) : null}

      {state.status === "running" ? (
        <div className="space-y-5">
          <div className="sticky top-2 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-2 text-sm font-black ${state.remainingSeconds <= 60 ? "text-red-600" : "text-[var(--ink)]"}`}>
                <Clock3 size={16} aria-hidden="true" />
                {formatDuration(state.remainingSeconds)}
              </span>
              <span className="text-sm text-[var(--muted)]">
                {t("prepTestMasteryExamAnswered")}: {answeredCount}/{total}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex min-h-11 items-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
            >
              {t("prepTestMasteryExamSubmit")}
            </button>
          </div>

          {SECTION_ORDER.map((section) => {
            const sectionQuestions = questions.filter((q) => q.section === section);
            return (
              <div key={section} className="space-y-3">
                <h2 className="text-lg font-black text-[var(--ink)]">
                  {sectionLabel(section, t)}
                </h2>
                {sectionQuestions.map((q, idx) => (
                  <div key={q.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                          {sectionLabel(section, t)} #{idx + 1}
                        </p>
                        <p className="mt-1 text-base font-semibold text-[var(--ink)]">{q.prompt}</p>
                        {q.promptSecondary ? (
                          <p className="text-sm text-[var(--muted)] mt-1">{q.promptSecondary}</p>
                        ) : null}
                      </div>
                      {q.speakText ? (
                        <button
                          type="button"
                          onClick={() => handleSpeak(q.speakText!)}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--primary)]"
                          aria-label={t("prepTestMasteryPlayAudio")}
                        >
                          <Volume2 size={18} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const selected = state.answers[q.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleAnswer(q.id, opt.id)}
                            className={`min-h-[48px] rounded-xl border px-4 py-2 text-left text-sm font-medium transition ${
                              selected
                                ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--ink)]"
                                : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : null}

      {state.status === "submitted" ? (
        <div className="space-y-5">
          {state.autoSubmitted ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-200">
              {t("prepTestMasteryExamTimeUp")}
            </div>
          ) : null}

          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
            <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryExamResult")}</p>
            <p className="text-5xl font-black text-[var(--ink)]">{score}%</p>
            <p className="text-sm text-[var(--muted)]">
              {t("prepTestMasteryExamAnswered")}: {answeredCount}/{total}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {SECTION_ORDER.map((section) => {
                const s = examSectionScore(questions, state, section);
                return (
                  <div key={section} className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                      {sectionLabel(section, t)}
                    </p>
                    <p className="mt-1 text-lg font-black text-[var(--ink)]">
                      {s.correct}/{s.total}
                    </p>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
            >
              <RotateCcw size={16} aria-hidden="true" />
              {t("prepTestMasteryExamRetry")}
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-[var(--ink)]">{t("prepTestMasteryExamReview")}</h2>
            {questions.map((q, i) => {
              const userAnswer = state.answers[q.id];
              const correct = userAnswer === q.correctOptionId;
              const correctLabel = q.options.find((o) => o.id === q.correctOptionId)?.label ?? q.correctOptionId;
              const userLabel = q.options.find((o) => o.id === userAnswer)?.label;
              return (
                <div key={q.id} className={`rounded-2xl border p-4 ${correct ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5"}`}>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                    #{i + 1} · {sectionLabel(q.section, t)}
                  </p>
                  <p className="mt-1 font-semibold text-[var(--ink)]">{q.prompt}</p>
                  <div className="mt-2 text-sm space-y-1">
                    <p>
                      <span className="text-[var(--muted)]">{t("prepTestMasteryYourAnswer")}: </span>
                      <span className={correct ? "text-emerald-700 dark:text-emerald-300 font-medium" : "text-red-700 dark:text-red-300 font-medium"}>
                        {userLabel ?? t("prepTestMasteryNotAnswered")}
                      </span>
                    </p>
                    {!correct ? (
                      <p>
                        <span className="text-[var(--muted)]">{t("prepTestMasteryCorrectAnswer")}: </span>
                        <span className="text-emerald-700 dark:text-emerald-300 font-medium">{correctLabel}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}

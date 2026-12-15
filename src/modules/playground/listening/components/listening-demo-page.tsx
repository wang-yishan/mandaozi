"use client";

import { ArrowLeft, RotateCcw, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

import { HANZI_CATEGORIES } from "../../shared/data/hanzi-vocab";
import { useListeningDrill } from "../hooks/use-listening-drill";
import { isSpeechSupported, speakHanzi, stopSpeech } from "../../shared/lib/speech";

function optionStateClass(args: {
  isAnswered: boolean;
  isSelected: boolean;
  isCorrectOption: boolean;
}): string {
  const { isAnswered, isSelected, isCorrectOption } = args;
  if (!isAnswered) {
    return "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)]";
  }
  if (isCorrectOption) {
    return "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
  }
  if (isSelected) {
    return "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300";
  }
  return "border-[var(--line)] bg-[var(--bg)] opacity-60";
}

export function ListeningDemoPage() {
  const t = useTranslation("playground");
  const items = useMemo(
    () => HANZI_CATEGORIES.flatMap((category) => category.items),
    [],
  );
  const {
    current,
    currentInfo,
    index,
    total,
    selected,
    isAnswered,
    isComplete,
    feedback,
    correctCount,
    answeredCount,
    select,
    next,
    newRound,
  } = useListeningDrill(items);

  const [speechSupported, setSpeechSupported] = useState(true);
  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  const play = useCallback(() => {
    if (!current) return;
    const ok = speakHanzi(current.char);
    setSpeechSupported(ok || isSpeechSupported());
  }, [current]);

  const handleNewRound = useCallback(() => {
    stopSpeech();
    newRound();
  }, [newRound]);

  const handleNext = useCallback(() => {
    stopSpeech();
    next();
  }, [next]);

  // Keyboard controls: 1-4 select, R replay, Enter next.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) {
        return;
      }

      if (!isComplete && current) {
        if (!isAnswered) {
          const num = Number(event.key);
          if (num >= 1 && num <= current.options.length) {
            event.preventDefault();
            select(current.options[num - 1] as string);
            return;
          }
        }
        if (event.key.toLowerCase() === "r" || event.key === " ") {
          // Avoid hijacking space when focus is on a button (native behavior).
          if (event.key === " " && tag === "button") return;
          event.preventDefault();
          play();
          return;
        }
      }

      if (event.key === "Enter" && isAnswered && !isComplete) {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, isAnswered, isComplete, select, play, handleNext]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="space-y-6">
        <div className="space-y-3">
          <Link
            href="/playground"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("menu.backToMenu")}
          </Link>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              <span>{t("listening.breadcrumbHome")}</span>
              <span className="mx-2">/</span>
              <span className="text-foreground">{t("listening.title")}</span>
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {t("listening.title")}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {t("listening.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-foreground">
              {t("listening.progress", {
                current: Math.min(index + 1, total),
                total,
              })}
            </span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-foreground">
              {t("listening.score", {
                correct: correctCount,
                answered: answeredCount,
              })}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={handleNewRound}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("listening.newRound")}
          </Button>
        </div>

        {isComplete ? (
          <Card className="p-6">
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                {t("listening.completeTitle")}
              </p>
              <p className="text-4xl font-semibold text-foreground">
                {correctCount} / {total}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("listening.completeBody", { correct: correctCount, total })}
              </p>
              <Button
                type="button"
                className="min-h-11"
                onClick={handleNewRound}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {t("listening.newRound")}
              </Button>
            </div>
          </Card>
        ) : current ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
            <Card className="p-6">
              <div className="flex min-h-[280px] flex-col items-center justify-center gap-5 text-center">
                <p className="text-sm text-muted-foreground">
                  {t("listening.prompt")}
                </p>
                <Button
                  type="button"
                  className="min-h-14 min-w-40 gap-2 text-base"
                  onClick={play}
                >
                  <Volume2 className="size-5" aria-hidden="true" />
                  {t("listening.play")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-11"
                  onClick={play}
                >
                  {t("listening.replay")}
                </Button>
                {!speechSupported ? (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    {t("listening.unsupported")}
                  </p>
                ) : null}

                <div aria-live="polite" className="min-h-16 space-y-1">
                  {feedback === "correct" ? (
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      {t("listening.correct")}
                    </p>
                  ) : feedback === "incorrect" ? (
                    <p className="text-sm font-medium text-red-700 dark:text-red-300">
                      {t("listening.incorrect")}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("listening.pressKeyHint")}
                    </p>
                  )}

                  {isAnswered ? (
                    <div className="space-y-1 pt-1">
                      <p className="text-lg font-semibold text-foreground">
                        {t("listening.answer")}:{" "}
                        <span className="hanzi">{current.char}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t("listening.pinyin")}:{" "}
                        <span className="font-medium text-foreground">
                          {currentInfo?.pinyin || "—"}
                        </span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t("listening.meaning")}:{" "}
                        <span className="font-medium text-foreground">
                          {t(current.meaningKey)}
                        </span>
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <div className="space-y-4">
                <h2 className="text-base font-semibold text-foreground">
                  {t("listening.prompt")}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {current.options.map((option, optionIndex) => {
                    const isSelected = selected === option;
                    const isCorrectOption = option === current.char;
                    return (
                      <button
                        key={`${current.char}-${option}-${optionIndex}`}
                        type="button"
                        disabled={isAnswered}
                        aria-label={t("listening.optionLabel", {
                          index: optionIndex + 1,
                          char: option,
                        })}
                        aria-pressed={isSelected}
                        onClick={() => select(option)}
                        className={`min-h-[88px] rounded-2xl border px-4 py-4 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:cursor-default ${optionStateClass(
                          { isAnswered, isSelected, isCorrectOption },
                        )}`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            {optionIndex + 1}
                          </span>
                          <span className="hanzi text-4xl font-semibold leading-none text-foreground sm:text-5xl">
                            {option}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    className="min-h-11"
                    disabled={!isAnswered}
                    onClick={handleNext}
                  >
                    {index + 1 >= total
                      ? t("listening.finish")
                      : t("listening.next")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-11"
                    onClick={handleNewRound}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("listening.newRound")}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </main>
  );
}

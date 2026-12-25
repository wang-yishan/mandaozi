"use client";

import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/i18n/hooks";
import type { HanziScript } from "@/lib/hanzi";
import { convertHanziScript } from "@/lib/hanzi";
import {
  isSpeechSupported,
  speakHanzi,
  stopSpeech,
} from "../../shared/lib/speech";
import type { HanziCategory, HanziVocabItem } from "../../shared/types";
import type {
  HanziWriterMode,
  HanziWriterStatus,
} from "../hooks/use-hanzi-writer";
import { useHanziWriter } from "../hooks/use-hanzi-writer";

type HanziWritingPanelProps = {
  category: HanziCategory;
  item: HanziVocabItem;
  onBack: () => void;
};

const MODES: HanziWriterMode[] = ["animation", "stroke", "test"];
const SCRIPTS: HanziScript[] = ["simplified", "traditional"];
const SMALL_WRITER_STYLE = { length: 120, padding: 8 } as const;

function StatusMessage({
  status,
  error,
  t,
}: {
  status: HanziWriterStatus;
  error: string | null;
  t: (key: string) => string;
}) {
  if (status === "loading") {
    return (
      <p className="text-sm text-muted-foreground">
        {t("writing.status.loading")}
      </p>
    );
  }
  if (status === "error") {
    return (
      <p className="text-sm text-red-600">
        {error ?? t("writing.status.error")}
      </p>
    );
  }
  return null;
}

export function HanziWritingPanel({
  category,
  item,
  onBack,
}: HanziWritingPanelProps) {
  const t = useTranslation("playground");
  const [mode, setMode] = useState<HanziWriterMode>("animation");
  const [isPaused, setIsPaused] = useState(false);
  const [script, setScript] = useState<HanziScript>("simplified");
  const [activeChar, setActiveChar] = useState(item.char);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [strokeStep, setStrokeStep] = useState(0);
  const [isStrokeAnimating, setIsStrokeAnimating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (script === "simplified") {
      setActiveChar(item.char);
      return;
    }
    void convertHanziScript(item.char, "traditional").then((converted) => {
      if (!cancelled) setActiveChar(converted);
    });
    return () => {
      cancelled = true;
    };
  }, [item.char, script]);

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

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
  } = useHanziWriter({ char: activeChar, mode, style: SMALL_WRITER_STYLE });

  useEffect(() => {
    void activeChar;
    void mode;
    setStrokeStep(0);
    setIsStrokeAnimating(false);
    setIsPaused(false);
  }, [activeChar, mode]);

  const handleModeChange = (nextMode: HanziWriterMode) => {
    setMode(nextMode);
    setIsPaused(false);
  };

  const handleScriptChange = (nextScript: HanziScript) => {
    stopSpeech();
    setScript(nextScript);
    setIsPaused(false);
  };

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

  const totalStrokes = info?.strokeCount || info?.strokeOrder?.length || 0;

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

  const handlePronounce = () => {
    speakHanzi(activeChar);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("writing.backToObjects")}
        </Button>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("writing.steps.write")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("writing.writingPractice")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("writing.selectedLocation")}:{" "}
          <span className="font-medium text-foreground">
            {t(category.titleKey)}
          </span>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Card className="p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t("writing.meaning")}
                </p>
                <p className="text-base font-medium text-foreground">
                  {t(item.meaningKey)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="hanzi text-5xl font-semibold text-foreground">
                  {activeChar}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handlePronounce}
                  disabled={!speechSupported}
                  aria-label={t("writing.controls.pronounce")}
                  title={t("writing.controls.pronounce")}
                >
                  <Volume2 className="size-5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {t("writing.script.label")}
              </p>
              <div className="flex flex-wrap gap-2">
                {SCRIPTS.map((value) => (
                  <Chip
                    key={value}
                    active={script === value}
                    onClick={() => handleScriptChange(value)}
                  >
                    {t(`writing.script.${value}`)}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {MODES.map((value) => (
                <Chip
                  key={value}
                  active={mode === value}
                  onClick={() => handleModeChange(value)}
                >
                  {t(`writing.modes.${value}`)}
                </Chip>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="mx-auto flex min-h-[160px] w-full max-w-[160px] items-center justify-center">
                {status === "loading" ? (
                  <Skeleton className="h-[136px] w-[136px] rounded-xl" />
                ) : null}
                <div
                  ref={containerRef}
                  role="img"
                  aria-label={activeChar}
                  className={status === "loading" ? "hidden" : "block"}
                />
              </div>
            </div>

            <StatusMessage status={status} error={error} t={t} />

            <div className="flex flex-wrap gap-2">
              {mode === "animation" ? (
                <>
                  <Button type="button" size="sm" onClick={handlePlay}>
                    <Play className="size-4" aria-hidden="true" />
                    {t("writing.controls.play")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={isPaused ? handleResume : handlePause}
                    disabled={status !== "ready"}
                  >
                    {isPaused ? (
                      <Play className="size-4" aria-hidden="true" />
                    ) : (
                      <Pause className="size-4" aria-hidden="true" />
                    )}
                    {isPaused
                      ? t("writing.controls.resume")
                      : t("writing.controls.pause")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleRestart}
                    disabled={status !== "ready"}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("writing.controls.restart")}
                  </Button>
                </>
              ) : null}

              {mode === "stroke" ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleNextStroke}
                    disabled={
                      status !== "ready" ||
                      isStrokeAnimating ||
                      (totalStrokes > 0 && strokeStep >= totalStrokes)
                    }
                  >
                    <StepForward className="size-4" aria-hidden="true" />
                    {t("writing.controls.nextStroke")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleRestart}
                    disabled={status !== "ready"}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("writing.controls.restart")}
                  </Button>
                </>
              ) : null}

              {mode === "test" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRestart}
                  disabled={status !== "ready"}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {t("writing.controls.restart")}
                </Button>
              ) : null}
            </div>

            {mode === "stroke" && totalStrokes > 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {strokeStep}/{totalStrokes}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: totalStrokes }, (_, index) => {
                    const stepNum = index + 1;
                    const isActive = stepNum === strokeStep;
                    const isComplete = stepNum < strokeStep;
                    return (
                      <div
                        key={stepNum}
                        className={`flex min-h-9 items-center justify-center rounded-lg border text-sm font-semibold ${
                          isActive
                            ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                            : isComplete
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-[var(--line)] bg-[var(--bg)] text-muted-foreground"
                        }`}
                      >
                        {stepNum}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {mode === "test" ? (
              <div className="rounded-xl bg-[var(--bg)] px-3 py-2 text-sm">
                {testStatus?.status === "complete" ? (
                  <p className="font-medium text-green-700">
                    {t("writing.test.complete")}
                  </p>
                ) : testStatus?.status === "correct" ? (
                  <p className="font-medium text-green-700">
                    {t("writing.test.correct")}
                  </p>
                ) : testStatus?.status === "mistake" ? (
                  <p className="font-medium text-amber-700">
                    {t("writing.test.mistake")}
                  </p>
                ) : (
                  <p className="text-muted-foreground">
                    {t("writing.test.hint")}
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </Card>

        <Card className="p-5">
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              {activeChar} · {t(item.meaningKey)}
            </h3>

            {status === "loading" && !info ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-40" />
              </div>
            ) : (
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">
                    {t("writing.pinyin")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {info?.pinyin || "—"}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

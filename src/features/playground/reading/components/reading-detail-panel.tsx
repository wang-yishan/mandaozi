"use client";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/i18n/hooks";
import { getPinyinTone, type HanziInfo } from "@/lib/hanzi";
import { getAdjacentItems } from "@mandaozi/shared/playground/shared/catalog";

import type { HanziVocabItem } from "../../shared/types";
import { useHanziInfo } from "../hooks/use-hanzi-info";
import type { ReadingCategory } from "../types";
import { AnnotatedText } from "./character-annotated";

type Props = {
  category: Pick<
    ReadingCategory,
    "id" | "titleKey" | "descriptionKey" | "items"
  >;
  item: HanziVocabItem;
  initialInfo?: HanziInfo | null;
  onBack: () => void;
  onSelect: (item: HanziVocabItem) => void;
};

type SelfCheckValue = "known" | "review";

function toneLabelKey(tone: 1 | 2 | 3 | 4 | 0) {
  if (tone === 0) return "reading.tones.neutral";
  return `reading.tones.tone${tone}`;
}

export function ReadingDetailPanel({
  category,
  item,
  initialInfo,
  onBack,
  onSelect,
}: Props) {
  const t = useTranslation("playground");
  const { status, info, error, retry } = useHanziInfo(item.char, initialInfo);
  const [showMeaning, setShowMeaning] = useState(false);
  const [selfCheck, setSelfCheck] = useState<Record<string, SelfCheckValue>>(
    {},
  );

  const { index, prev, next } = getAdjacentItems(category.items, item.char);

  const displayInfo = info ?? initialInfo ?? null;
  const tone = useMemo(
    () => getPinyinTone(displayInfo?.pinyin ?? ""),
    [displayInfo?.pinyin],
  );
  const chars = Array.from(item.char);
  const pinyinList =
    chars.length === 1 && displayInfo?.pinyin
      ? [displayInfo.pinyin]
      : displayInfo?.pinyin
        ? displayInfo.pinyin.trim().split(/\s+/).filter(Boolean)
        : [];
  const zhuyinList =
    chars.length === 1 && displayInfo?.zhuyin
      ? [displayInfo.zhuyin]
      : undefined;

  const goPrev = useCallback(() => {
    if (prev) onSelect(prev);
  }, [prev, onSelect]);
  const goNext = useCallback(() => {
    if (next) onSelect(next);
  }, [next, onSelect]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable)
        return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goPrev, goNext]);

  const selfCheckValue = selfCheck[item.char];
  const knownCount = Object.values(selfCheck).filter(
    (v) => v === "known",
  ).length;
  const reviewCount = Object.values(selfCheck).filter(
    (v) => v === "review",
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-11"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("reading.backToObjects")}
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            {t("reading.steps.read")}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {t("reading.readingPractice")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("reading.selectedLocation")}:{" "}
            <span className="font-medium text-foreground">
              {t(category.titleKey)}
            </span>
          </p>
        </div>
        <div className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-sm font-medium text-foreground">
          {t("reading.progress", {
            current: index + 1,
            total: category.items.length,
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Card className="p-6">
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm text-muted-foreground">{t("reading.hint")}</p>
            <AnnotatedText
              text={item.char}
              pinyin={pinyinList}
              zhuyin={zhuyinList}
              showAnnotation={Boolean(displayInfo?.pinyin)}
              hanziClassName="text-[clamp(4rem,18vw,9rem)] font-semibold"
              annotationClassName="text-xs sm:text-sm"
            />
            <div aria-live="polite" className="space-y-2">
              {status === "loading" && !displayInfo ? (
                <Skeleton className="mx-auto h-7 w-24" />
              ) : status === "error" && !displayInfo ? (
                <div className="space-y-2">
                  <p className="text-sm text-red-600">
                    {error ?? "Failed to load."}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-11"
                    onClick={retry}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {t("reading.retry")}
                  </Button>
                </div>
              ) : (
                <>
                  {displayInfo?.pinyin ? (
                    <div className="flex items-center justify-center gap-2">
                      <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-medium text-[var(--primary)]">
                        {t(toneLabelKey(tone))}
                      </span>
                    </div>
                  ) : null}
                  <div className="min-h-7">
                    {showMeaning ? (
                      <p className="text-lg text-foreground">
                        {t(item.meaningKey)}
                      </p>
                    ) : (
                      <p className="text-lg text-muted-foreground">••••</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-11"
              onClick={() => setShowMeaning((value) => !value)}
            >
              {showMeaning ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
              {showMeaning ? t("reading.hide") : t("reading.reveal")}
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              {item.char} · {showMeaning ? t(item.meaningKey) : "••••"}
            </h3>

            {status === "loading" && !displayInfo ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            ) : (
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">
                    {t("reading.pinyin")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {displayInfo?.pinyin || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {t("reading.meaning")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {showMeaning ? t(item.meaningKey) : "••••"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {t("reading.strokeCount")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {displayInfo?.strokeCount ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {t("reading.radical")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {displayInfo?.radical || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">
                    {t("reading.structure")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {displayInfo?.structure || "—"}
                  </dd>
                </div>
              </dl>
            )}

            <div className="space-y-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-foreground">
                  {t("reading.selfCheck.title")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("reading.selfCheck.knownCount", { count: knownCount })} ·{" "}
                  {t("reading.selfCheck.reviewCount", { count: reviewCount })}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={selfCheckValue === "known" ? "default" : "outline"}
                  className="min-h-11"
                  onClick={() =>
                    setSelfCheck((prev) => ({ ...prev, [item.char]: "known" }))
                  }
                >
                  {t("reading.selfCheck.knewIt")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={
                    selfCheckValue === "review" ? "secondary" : "outline"
                  }
                  className="min-h-11"
                  onClick={() =>
                    setSelfCheck((prev) => ({ ...prev, [item.char]: "review" }))
                  }
                >
                  {t("reading.selfCheck.reviewAgain")}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-11"
                disabled={!prev}
                onClick={goPrev}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                {t("reading.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-11"
                disabled={!next}
                onClick={goNext}
              >
                {t("reading.next")}
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

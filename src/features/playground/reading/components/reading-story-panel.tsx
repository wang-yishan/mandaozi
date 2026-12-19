"use client";

import { ArrowLeft, Eye, EyeOff, RotateCcw, Volume2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useTranslation } from "@/i18n/hooks";
import {
  resolveLineMeaning,
  resolveStoryTitle,
} from "@mandaozi/shared/playground/reading/meaning";
import { speakHanzi } from "../../shared/lib/speech";
import type { HanziCategory } from "../../shared/types";
import { useStoryPinyin } from "../hooks/use-story-pinyin";
import type { ReadingStory } from "../types";
import { RubyLine } from "./ruby-line";

type Props = {
  category: Pick<HanziCategory, "titleKey">;
  story: ReadingStory;
  onBack: () => void;
};

export function ReadingStoryPanel({ category, story, onBack }: Props) {
  const t = useTranslation("playground");
  const locale = useLocale();
  const { annotationByLine, status, error, retry } = useStoryPinyin(
    story.lines,
    true,
  );
  const [showPinyin, setShowPinyin] = useState(true);
  const [showMeaning, setShowMeaning] = useState(false);

  const storyTitle = resolveStoryTitle(story, locale as "id" | "en", t);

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
          {t("reading.story.backToLocations")}
        </Button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            {t("reading.story.label")}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {storyTitle}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("reading.selectedLocation")}:{" "}
            <span className="font-medium text-foreground">
              {t(category.titleKey)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={() => setShowPinyin((value) => !value)}
            aria-pressed={showPinyin}
          >
            {showPinyin ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
            {showPinyin
              ? t("reading.story.hidePinyin")
              : t("reading.story.showPinyin")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={() => setShowMeaning((value) => !value)}
            aria-pressed={showMeaning}
          >
            {showMeaning ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
            {showMeaning ? t("reading.hide") : t("reading.reveal")}
          </Button>
        </div>
      </div>

      {status === "error" ? (
        <Card className="p-5">
          <div className="space-y-3">
            <p className="text-sm text-red-600">
              {error ?? t("reading.story.error")}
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
        </Card>
      ) : null}

      {status === "loading" ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t("reading.story.loadingPinyin")}
        </p>
      ) : null}

      <section
        className="space-y-3"
        aria-label={t("reading.story.dialogueLabel")}
      >
        {story.lines.map((line) => {
          const annotation = annotationByLine.get(line.id);
          const meaning = resolveLineMeaning(line, locale as "id" | "en", t);

          return (
            <Card key={line.id} className="p-4 sm:p-5">
              <div className="flex gap-3">
                <div className="flex shrink-0 flex-col items-center gap-2">
                  {line.speakerKey ? (
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--primary-soft)] text-sm font-semibold text-[var(--primary)]">
                      {t(line.speakerKey)}
                    </span>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9"
                    aria-label={t("reading.story.speakLine")}
                    onClick={() => speakHanzi(line.hanzi)}
                  >
                    <Volume2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <RubyLine
                    text={line.hanzi}
                    pinyin={annotation?.pinyin ?? line.pinyin}
                    zhuyin={annotation?.zhuyin ?? line.zhuyin}
                    showPinyin={showPinyin}
                  />

                  <div className="min-h-6" aria-live="polite">
                    {showMeaning ? (
                      <p className="text-sm text-muted-foreground sm:text-base">
                        {meaning}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground/60">••••</p>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}

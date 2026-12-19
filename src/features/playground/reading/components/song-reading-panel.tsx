"use client";

import { ArrowLeft, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useTranslation } from "@/i18n/hooks";
import {
  resolveLineMeaning,
  resolveStoryTitle,
} from "@mandaozi/shared/playground/reading/meaning";
import { speakHanzi } from "../../shared/lib/speech";
import type { ReadingStory } from "../types";
import { RubyLine } from "./ruby-line";

type Props = {
  story: ReadingStory;
  onBack: () => void;
};

function lineNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function SongReadingPanel({ story, onBack }: Props) {
  const t = useTranslation("playground");
  const locale = useLocale() as "id" | "en";
  const title = resolveStoryTitle(story, locale, t);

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
          {t("reading.song.backToVariants")}
        </Button>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("reading.song.label")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {story.artist ? (
          <p className="text-sm text-muted-foreground">{story.artist}</p>
        ) : null}
      </div>

      <section className="space-y-3" aria-label={t("reading.song.label")}>
        {story.lines.map((line, index) => {
          const meaning =
            line.meaning?.[locale] ??
            (line.meaningKey ? t(line.meaningKey) : "");

          return (
            <Card key={line.id} className="p-4 sm:p-5">
              <div className="flex gap-3">
                <div className="flex shrink-0 flex-col items-center gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--primary-soft)] text-xs font-semibold text-[var(--primary)]">
                    {lineNumber(index)}
                  </span>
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
                    pinyin={line.pinyin}
                    zhuyin={line.zhuyin}
                    showPinyin
                  />
                  {meaning ? (
                    <p className="text-sm text-muted-foreground sm:text-base">
                      {meaning}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}

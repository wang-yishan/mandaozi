"use client";

import { ArrowLeft, Volume2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useTranslation } from "@/i18n/hooks";
import type { SongData } from "@mandaozi/shared/playground/songs/schema";
import { speakHanzi } from "../../shared/lib/speech";
import { RubyLine } from "./ruby-line";

type Props = {
  song: SongData;
  onBack: () => void;
  backLabelKey?: string;
};

type LineVisibility = { pinyin: boolean; zhuyin: boolean; meaning: boolean };
const DEFAULT_VISIBILITY: LineVisibility = {
  pinyin: true,
  zhuyin: true,
  meaning: true,
};

function lineNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function SongReadingPanel({
  song,
  onBack,
  backLabelKey = "reading.song.backToCatalog",
}: Props) {
  const t = useTranslation("playground");
  const locale = useLocale() as "id" | "en";
  const title = song.title[locale] ?? song.title.en;
  const [visibility, setVisibility] = useState<Record<string, LineVisibility>>(
    {},
  );

  const getVisibility = (lineId: string): LineVisibility =>
    visibility[lineId] ?? DEFAULT_VISIBILITY;

  const toggle = (lineId: string, key: keyof LineVisibility) => {
    setVisibility((prev) => {
      const current = prev[lineId] ?? DEFAULT_VISIBILITY;
      return { ...prev, [lineId]: { ...current, [key]: !current[key] } };
    });
  };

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
          {t(backLabelKey)}
        </Button>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("reading.song.label")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {song.artist ? (
          <p className="text-sm text-muted-foreground">{song.artist}</p>
        ) : null}
      </div>

      <section className="space-y-3" aria-label={t("reading.song.label")}>
        {song.lines.map((line, index) => {
          const meaning = line.meaning[locale] ?? line.meaning.en;
          const lineVisibility = getVisibility(line.id);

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

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {t("reading.song.annotationLabel")}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={lineVisibility.pinyin ? "secondary" : "outline"}
                      className="h-8 min-h-8 px-2 text-xs"
                      aria-pressed={lineVisibility.pinyin}
                      aria-label={t("reading.song.togglePinyin")}
                      onClick={() => toggle(line.id, "pinyin")}
                    >
                      Pinyin
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={lineVisibility.zhuyin ? "secondary" : "outline"}
                      className="h-8 min-h-8 px-2 text-xs"
                      aria-pressed={lineVisibility.zhuyin}
                      aria-label={t("reading.song.toggleZhuyin")}
                      onClick={() => toggle(line.id, "zhuyin")}
                    >
                      Zhuyin
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={lineVisibility.meaning ? "secondary" : "outline"}
                      className="h-8 min-h-8 px-2 text-xs"
                      aria-pressed={lineVisibility.meaning}
                      aria-label={t("reading.song.toggleMeaning")}
                      onClick={() => toggle(line.id, "meaning")}
                    >
                      {t("reading.song.meaningLabel")}
                    </Button>
                  </div>

                  <RubyLine
                    text={line.hanzi}
                    pinyin={line.pinyin}
                    showPinyin={lineVisibility.pinyin}
                    showZhuyin={lineVisibility.zhuyin}
                  />
                  {meaning && lineVisibility.meaning ? (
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

"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";
import { getHanziService, type HanziInfo } from "@/lib/hanzi";

import type { HanziVocabItem } from "../../shared/types";
import type { ReadingCategory } from "../types";
import { AnnotatedText } from "./character-annotated";

type Props = {
  category: Pick<
    ReadingCategory,
    "id" | "titleKey" | "descriptionKey" | "items"
  >;
  onBack: () => void;
  onSelect: (item: HanziVocabItem) => void;
};

type CharAnnotation = {
  pinyin: string[];
  zhuyin: string[];
};

function toAnnotation(item: HanziVocabItem, infos: Map<string, HanziInfo>) {
  const chars = Array.from(item.char);
  const pinyin: string[] = [];
  const zhuyin: string[] = [];

  for (const char of chars) {
    const info = infos.get(char);
    pinyin.push(info?.pinyin ?? "");
    zhuyin.push(info?.zhuyin ?? "");
  }

  return { pinyin, zhuyin } satisfies CharAnnotation;
}

export function ReadingVocabularyGrid({ category, onBack, onSelect }: Props) {
  const t = useTranslation("playground");
  const [infos, setInfos] = useState<Map<string, HanziInfo>>(new Map());

  const charsKey = useMemo(
    () => category.items.map((item) => item.char).join(""),
    [category.items],
  );

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const results = await getHanziService().describeMany(charsKey);
        if (cancelled) return;
        const next = new Map<string, HanziInfo>();
        for (const info of results) {
          if (info.char) next.set(info.char, info);
        }
        setInfos(next);
      } catch {
        if (!cancelled) setInfos(new Map());
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [charsKey]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("reading.backToLocations")}
        </Button>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("reading.steps.object")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("reading.chooseObject")}
        </h2>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {t(category.titleKey)}
          </span>
          {" — "}
          {t(category.descriptionKey)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {category.items.map((item) => {
          const annotation = toAnnotation(item, infos);

          return (
            <button
              key={item.char}
              type="button"
              aria-label={`${item.char} - ${t(item.meaningKey)}`}
              onClick={() => onSelect(item)}
              className="min-h-11 text-left"
            >
              <Card className="flex h-full flex-col items-center gap-2 p-4 text-center transition hover:border-[var(--primary)] hover:shadow-sm">
                <AnnotatedText
                  text={item.char}
                  pinyin={annotation.pinyin}
                  zhuyin={annotation.zhuyin}
                  showAnnotation={annotation.pinyin.some(Boolean)}
                  hanziClassName="text-4xl font-semibold"
                  annotationClassName="text-[10px] sm:text-[11px]"
                />
                <span className="text-sm text-muted-foreground">
                  {t(item.meaningKey)}
                </span>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

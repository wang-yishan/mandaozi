"use client";

import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";

import type { HanziVocabItem } from "../../shared/types";
import type { ReadingCategory } from "../types";

type Props = {
  category: Pick<
    ReadingCategory,
    "id" | "titleKey" | "descriptionKey" | "items"
  >;
  onBack: () => void;
  onSelect: (item: HanziVocabItem) => void;
};

export function ReadingVocabularyGrid({ category, onBack, onSelect }: Props) {
  const t = useTranslation("playground");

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
        {category.items.map((item) => (
          <button
            key={item.char}
            type="button"
            aria-label={`${item.char} - ${t(item.meaningKey)}`}
            onClick={() => onSelect(item)}
            className="text-left min-h-11"
          >
            <Card className="flex h-full flex-col items-center gap-2 p-4 text-center transition hover:border-[var(--primary)] hover:shadow-sm">
              <span className="hanzi text-4xl font-semibold text-foreground">
                {item.char}
              </span>
              <span className="text-sm text-muted-foreground">
                {t(item.meaningKey)}
              </span>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}

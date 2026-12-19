"use client";

import { BookOpen, Music } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";

type Variant = "standard" | "song";

type Props = {
  onSelect: (variant: Variant) => void;
};

const VARIANTS: Array<{
  id: Variant;
  icon: typeof BookOpen;
  titleKey: string;
  descriptionKey: string;
  sample: string;
}> = [
  {
    id: "standard",
    icon: BookOpen,
    titleKey: "reading.variants.standard.title",
    descriptionKey: "reading.variants.standard.description",
    sample: "文",
  },
  {
    id: "song",
    icon: Music,
    titleKey: "reading.variants.song.title",
    descriptionKey: "reading.variants.song.description",
    sample: "情",
  },
];

export function ReadingVariantPicker({ onSelect }: Props) {
  const t = useTranslation("playground");

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("reading.variants.label")}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {VARIANTS.map((variant) => {
          const Icon = variant.icon;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelect(variant.id)}
              className="text-left"
            >
              <Card className="h-full p-5 transition hover:border-[var(--primary)] hover:shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="inline-flex size-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-foreground">
                        {t(variant.titleKey)}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t(variant.descriptionKey)}
                      </p>
                    </div>
                  </div>
                  <span
                    className="hanzi text-4xl font-semibold text-foreground/80"
                    aria-hidden="true"
                  >
                    {variant.sample}
                  </span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { Coffee, House } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";

import type { HanziCategory } from "../../shared/types";

type LocationCategoryPickerProps = {
  categories: readonly HanziCategory[];
  onSelect: (categoryId: HanziCategory["id"]) => void;
};

function CategoryIcon({ icon }: { icon: HanziCategory["icon"] }) {
  if (icon === "coffee") {
    return <Coffee className="size-5" aria-hidden="true" />;
  }
  return <House className="size-5" aria-hidden="true" />;
}

export function LocationCategoryPicker({
  categories,
  onSelect,
}: LocationCategoryPickerProps) {
  const t = useTranslation("playground");

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("writing.steps.location")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("writing.chooseLocation")}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className="text-left"
          >
            <Card className="h-full p-5 transition hover:border-[var(--primary)] hover:shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <div className="inline-flex size-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <CategoryIcon icon={category.icon} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {t(category.titleKey)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {t(category.descriptionKey)}
                    </p>
                  </div>
                </div>
                <span
                  className="hanzi text-4xl font-semibold text-foreground/80"
                  aria-hidden="true"
                >
                  {category.sampleChar}
                </span>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}

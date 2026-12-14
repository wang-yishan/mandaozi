"use client";

import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";

import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

import {
  getCategoryById,
  HANZI_CATEGORIES,
} from "../../shared/data/hanzi-vocab";
import type { HanziCategoryId, HanziVocabItem } from "../../shared/types";
import { useHanziInfos } from "../hooks/use-hanzi-infos";
import { ReadingDetailPanel } from "./reading-detail-panel";
import { ReadingLocationPicker } from "./reading-location-picker";
import { ReadingVocabularyGrid } from "./reading-vocabulary-grid";

export function ReadingDemoPage() {
  const t = useTranslation("playground");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<HanziCategoryId | null>(null);
  const [selectedItem, setSelectedItem] = useState<HanziVocabItem | null>(null);

  const selectedCategory = selectedCategoryId
    ? getCategoryById(selectedCategoryId)
    : undefined;

  const categoryChars = useMemo(
    () => selectedCategory?.items.map((item) => item.char) ?? [],
    [selectedCategory],
  );
  const { infos } = useHanziInfos(categoryChars, Boolean(selectedCategory));

  const handleSelectCategory = (categoryId: HanziCategoryId) => {
    setSelectedCategoryId(categoryId);
    setSelectedItem(null);
  };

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
              <span>{t("reading.breadcrumbHome")}</span>
              <span className="mx-2">/</span>
              <span>{t("reading.title")}</span>
              {selectedCategory ? (
                <>
                  <span className="mx-2">/</span>
                  <span className="text-foreground">
                    {t(selectedCategory.titleKey)}
                  </span>
                </>
              ) : null}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {t("reading.title")}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {t("reading.subtitle")}
            </p>
          </div>
        </div>

        {!selectedCategory ? (
          <ReadingLocationPicker
            categories={HANZI_CATEGORIES}
            onSelect={handleSelectCategory}
          />
        ) : null}

        {selectedCategory && !selectedItem ? (
          <ReadingVocabularyGrid
            category={selectedCategory}
            onBack={() => {
              setSelectedCategoryId(null);
              setSelectedItem(null);
            }}
            onSelect={setSelectedItem}
          />
        ) : null}

        {selectedCategory && selectedItem ? (
          <ReadingDetailPanel
            key={selectedItem.char}
            category={selectedCategory}
            item={selectedItem}
            initialInfo={infos?.get(selectedItem.char) ?? null}
            onBack={() => setSelectedItem(null)}
            onSelect={setSelectedItem}
          />
        ) : null}
      </div>
    </main>
  );
}

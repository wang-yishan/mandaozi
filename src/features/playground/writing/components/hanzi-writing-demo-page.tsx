"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

import {
  getCategoryById,
  HANZI_CATEGORIES,
} from "../../shared/data/hanzi-vocab";
import type { HanziCategoryId, HanziVocabItem } from "../../shared/types";
import { HanziWritingPanel } from "./hanzi-writing-panel";
import { LocationCategoryPicker } from "./location-category-picker";
import { VocabularyGrid } from "./vocabulary-grid";

export function HanziWritingDemoPage() {
  const t = useTranslation("playground");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<HanziCategoryId | null>(null);
  const [selectedItem, setSelectedItem] = useState<HanziVocabItem | null>(null);

  const selectedCategory = selectedCategoryId
    ? getCategoryById(selectedCategoryId)
    : undefined;

  const handleSelectCategory = (categoryId: HanziCategoryId) => {
    setSelectedCategoryId(categoryId);
    setSelectedItem(null);
  };

  const handleBackToLocations = () => {
    setSelectedCategoryId(null);
    setSelectedItem(null);
  };

  const handleBackToObjects = () => {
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
            <p className="text-sm font-medium text-muted-foreground">
              Playground
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {t("writing.title")}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {t("writing.subtitle")}
            </p>
          </div>
        </div>

        {!selectedCategory ? (
          <LocationCategoryPicker
            categories={HANZI_CATEGORIES}
            onSelect={handleSelectCategory}
          />
        ) : null}

        {selectedCategory && !selectedItem ? (
          <VocabularyGrid
            category={selectedCategory}
            onBack={handleBackToLocations}
            onSelect={setSelectedItem}
          />
        ) : null}

        {selectedCategory && selectedItem ? (
          <HanziWritingPanel
            category={selectedCategory}
            item={selectedItem}
            onBack={handleBackToObjects}
          />
        ) : null}
      </div>
    </main>
  );
}

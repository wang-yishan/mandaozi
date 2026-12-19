"use client";

import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { getSongById } from "@mandaozi/shared/playground/songs/catalog/registry";

import type { HanziVocabItem } from "../../shared/types";
import { READING_CATEGORIES, getReadingCategoryById } from "../data/categories";
import { getStoryByLocationId } from "../data/stories";
import { useHanziInfos } from "../hooks/use-hanzi-infos";
import type { ReadingCategoryId } from "../types";
import { ReadingDetailPanel } from "./reading-detail-panel";
import { ReadingLocationPicker } from "./reading-location-picker";
import { ReadingStoryPanel } from "./reading-story-panel";
import { ReadingVariantPicker } from "./reading-variant-picker";
import { ReadingVocabularyGrid } from "./reading-vocabulary-grid";
import { SongCatalogPanel } from "./song-catalog-panel";
import { SongReadingPanel } from "./song-reading-panel";

type ReadingMode = "character" | "story";
type ReadingVariant = "standard" | "song";

export function ReadingDemoPage() {
  const t = useTranslation("playground");
  const [variant, setVariant] = useState<ReadingVariant | null>(null);
  const [mode, setMode] = useState<ReadingMode>("character");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<ReadingCategoryId | null>(null);
  const [selectedItem, setSelectedItem] = useState<HanziVocabItem | null>(null);
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);

  const selectedCategory = selectedCategoryId
    ? getReadingCategoryById(selectedCategoryId)
    : undefined;

  const selectedStory =
    mode === "story" && selectedCategoryId
      ? getStoryByLocationId(selectedCategoryId)
      : undefined;

  const selectedSong = selectedSongId ? getSongById(selectedSongId) : undefined;

  const categoryChars = useMemo(
    () => selectedCategory?.items.map((item) => item.char) ?? [],
    [selectedCategory],
  );
  const { infos } = useHanziInfos(
    categoryChars,
    variant === "standard" && mode === "character" && Boolean(selectedCategory),
  );

  const handleSelectCategory = (categoryId: ReadingCategoryId) => {
    setSelectedCategoryId(categoryId);
    setSelectedItem(null);
  };

  const handleModeChange = (nextMode: ReadingMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSelectedCategoryId(null);
    setSelectedItem(null);
  };

  const handleBackToVariants = () => {
    setVariant(null);
    setMode("character");
    setSelectedCategoryId(null);
    setSelectedItem(null);
    setSelectedSongId(null);
  };

  const variantLabel =
    variant === "standard"
      ? t("reading.variants.standard.title")
      : variant === "song"
        ? t("reading.variants.song.title")
        : null;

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
              {variantLabel ? (
                <>
                  <span className="mx-2">/</span>
                  <span className="text-foreground">{variantLabel}</span>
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

        {variant === "standard" && !selectedCategory ? (
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-10 px-0 text-muted-foreground hover:text-foreground"
              onClick={handleBackToVariants}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("reading.song.backToVariants")}
            </Button>
          </div>
        ) : null}

        {variant === null ? (
          <ReadingVariantPicker onSelect={setVariant} />
        ) : null}

        {variant === "standard" ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              {t("reading.modes.label")}
            </p>
            <section
              className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1"
              aria-label={t("reading.modes.label")}
            >
              <Button
                type="button"
                size="sm"
                variant={mode === "character" ? "default" : "ghost"}
                className="min-h-10"
                aria-pressed={mode === "character"}
                onClick={() => handleModeChange("character")}
              >
                {t("reading.modes.character")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === "story" ? "default" : "ghost"}
                className="min-h-10"
                aria-pressed={mode === "story"}
                onClick={() => handleModeChange("story")}
              >
                {t("reading.modes.story")}
              </Button>
            </section>
          </div>
        ) : null}

        {variant === "standard" && !selectedCategory ? (
          <ReadingLocationPicker
            categories={READING_CATEGORIES}
            onSelect={handleSelectCategory}
          />
        ) : null}

        {variant === "standard" &&
        mode === "character" &&
        selectedCategory &&
        !selectedItem ? (
          <ReadingVocabularyGrid
            category={selectedCategory}
            onBack={() => {
              setSelectedCategoryId(null);
              setSelectedItem(null);
            }}
            onSelect={setSelectedItem}
          />
        ) : null}

        {variant === "standard" &&
        mode === "character" &&
        selectedCategory &&
        selectedItem ? (
          <ReadingDetailPanel
            key={selectedItem.char}
            category={selectedCategory}
            item={selectedItem}
            initialInfo={infos?.get(selectedItem.char) ?? null}
            onBack={() => setSelectedItem(null)}
            onSelect={setSelectedItem}
          />
        ) : null}

        {variant === "standard" &&
        mode === "story" &&
        selectedCategory &&
        selectedStory ? (
          <ReadingStoryPanel
            category={selectedCategory}
            story={selectedStory}
            onBack={() => {
              setSelectedCategoryId(null);
              setSelectedItem(null);
            }}
          />
        ) : null}

        {variant === "song" && !selectedSongId ? (
          <SongCatalogPanel
            onBack={handleBackToVariants}
            onSelect={setSelectedSongId}
          />
        ) : null}

        {variant === "song" && selectedSong ? (
          <SongReadingPanel
            song={selectedSong.data}
            onBack={() => setSelectedSongId(null)}
          />
        ) : null}
      </div>
    </main>
  );
}

"use client";

import { ArrowLeft, Music2, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale, useTranslation } from "@/i18n/hooks";
import { SONG_CATEGORIES } from "@mandaozi/shared/playground/songs/catalog/categories";
import { filterSongs } from "@mandaozi/shared/playground/songs/catalog/filter-songs";
import { SONG_CATALOG } from "@mandaozi/shared/playground/songs/catalog/registry";
import type {
  RegisteredSong,
  SongCategoryId,
} from "@mandaozi/shared/playground/songs/catalog/types";

type Props = {
  songs?: readonly RegisteredSong[];
  onSelect: (songId: string) => void;
  onBack: () => void;
};

type CategoryFilter = "all" | SongCategoryId;

export function SongCatalogPanel({
  songs = SONG_CATALOG,
  onSelect,
  onBack,
}: Props) {
  const t = useTranslation("playground");
  const locale = useLocale() as "id" | "en";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const visibleSongs = useMemo(
    () => filterSongs(songs, { query, category }),
    [songs, query, category],
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-11 px-0 text-muted-foreground hover:text-foreground"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("reading.song.backToVariants")}
        </Button>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          {t("reading.variants.song.title")}
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("reading.song.catalog.title")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("reading.song.catalog.subtitle")}
        </p>
      </div>

      <div className="space-y-3">
        <label className="relative block">
          <span className="sr-only">{t("reading.song.catalog.searchLabel")}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("reading.song.catalog.searchPlaceholder")}
            className="min-h-11 pl-9"
            aria-label={t("reading.song.catalog.searchLabel")}
          />
        </label>

        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            {t("reading.song.catalog.filterLabel")}
          </p>
          <div className="flex flex-wrap gap-2" aria-label={t("reading.song.catalog.filterLabel")}>
            <Button
              type="button"
              size="sm"
              variant={category === "all" ? "default" : "outline"}
              className="min-h-9"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
            >
              {t("reading.song.catalog.allCategories")}
            </Button>
            {SONG_CATEGORIES.map((option) => (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={category === option.id ? "default" : "outline"}
                className="min-h-9"
                aria-pressed={category === option.id}
                onClick={() => setCategory(option.id)}
              >
                {t(option.labelKey)}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        {t("reading.song.catalog.resultCount", { count: visibleSongs.length })}
      </p>

      {visibleSongs.length === 0 ? (
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">
            {t("reading.song.catalog.empty")}
          </p>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleSongs.map((song) => {
            const title = song.meta.title[locale] ?? song.meta.title.en;
            return (
              <button
                key={song.meta.id}
                type="button"
                onClick={() => onSelect(song.meta.id)}
                className="text-left"
              >
                <Card className="h-full p-4 transition hover:border-[var(--primary)] hover:shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      {song.meta.coverChar ? (
                        <span className="hanzi text-lg font-semibold" aria-hidden="true">
                          {song.meta.coverChar}
                        </span>
                      ) : (
                        <Music2 className="size-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="truncate text-base font-semibold text-foreground">
                        {title}
                      </h3>
                      <p className="truncate text-sm text-muted-foreground">
                        {song.meta.artist}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-muted-foreground">
                          {t("reading.song.catalog.lineCount", {
                            count: song.data.lines.length,
                          })}
                        </span>
                        {song.meta.categories.map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex rounded-full border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {t(`reading.song.catalog.categories.${cat}`)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

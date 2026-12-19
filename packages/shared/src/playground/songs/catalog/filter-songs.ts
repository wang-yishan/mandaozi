import type { RegisteredSong, SongCategoryId } from "./types";

export type SongCatalogFilter = {
  query?: string;
  categories?: readonly SongCategoryId[];
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function matchesQuery(song: RegisteredSong, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;

  const { meta } = song;
  const haystacks = [
    meta.id,
    meta.artist,
    meta.title.id,
    meta.title.en,
    // allow matching by hanzi lines (small catalog; linear scan is fine)
    ...song.data.lines.map((line) => line.hanzi),
  ];

  return haystacks.some((value) => normalize(value).includes(q));
}

function matchesCategories(
  song: RegisteredSong,
  categories: readonly SongCategoryId[] | undefined,
): boolean {
  if (!categories || categories.length === 0) return true;
  return categories.some((category) => song.meta.categories.includes(category));
}

/**
 * Pure catalog query. UI calls this; no React/DOM dependency.
 */
export function filterSongs(
  songs: readonly RegisteredSong[],
  filter: SongCatalogFilter = {},
): RegisteredSong[] {
  return songs.filter(
    (song) =>
      matchesCategories(song, filter.categories) &&
      matchesQuery(song, filter.query ?? ""),
  );
}

import type { RegisteredSong, SongCategoryId } from "./types";

export type SongCatalogFilter = {
  query?: string;
  category?: SongCategoryId | "all";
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

function matchesCategory(
  song: RegisteredSong,
  category: SongCategoryId | "all" | undefined,
): boolean {
  if (!category || category === "all") return true;
  return song.meta.categories.includes(category);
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
      matchesCategory(song, filter.category) && matchesQuery(song, filter.query ?? ""),
  );
}

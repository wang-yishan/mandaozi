import type { SongCategoryOption } from "./types";

export const SONG_CATEGORIES: readonly SongCategoryOption[] = [
  { id: "mandopop", labelKey: "reading.song.catalog.categories.mandopop" },
  { id: "ballad", labelKey: "reading.song.catalog.categories.ballad" },
  { id: "ost", labelKey: "reading.song.catalog.categories.ost" },
] as const;

export function getSongCategoryById(id: SongCategoryOption["id"]) {
  return SONG_CATEGORIES.find((c) => c.id === id);
}

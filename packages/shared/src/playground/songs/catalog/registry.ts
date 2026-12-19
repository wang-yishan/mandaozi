import { qingFeiDeYi } from "./qing-fei-de-yi";
import type { RegisteredSong, SongMeta } from "./types";

/**
 * Song registry (composition root).
 * To register a new song: create catalog/<song-id>/ folder and append it here.
 */
export const SONG_CATALOG: readonly RegisteredSong[] = [qingFeiDeYi];

export function listSongMetas(): readonly SongMeta[] {
  return SONG_CATALOG.map((song) => song.meta);
}

export function getSongById(id: string): RegisteredSong | undefined {
  return SONG_CATALOG.find((song) => song.meta.id === id);
}

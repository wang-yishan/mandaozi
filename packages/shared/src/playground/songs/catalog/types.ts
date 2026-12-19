import type { LocalizedText } from "../../shared/types";
import type { SongData } from "../schema";

/**
 * Song filter categories. Extend this union + SONG_CATEGORIES to add more.
 * (OCP: add a category without changing filter/UI logic.)
 */
export type SongCategoryId = "mandopop" | "ballad" | "ost";

export type SongCategoryOption = {
  id: SongCategoryId;
  labelKey: string;
};

export type SongMeta = {
  id: string;
  title: LocalizedText;
  artist: string;
  categories: readonly SongCategoryId[];
  /** Optional single-char preview used in catalog cards. */
  coverChar?: string;
};

export type RegisteredSong = {
  meta: SongMeta;
  data: SongData;
};

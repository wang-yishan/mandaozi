import type {
  HanziCategory,
  HanziCategoryId,
  LocalizedText,
} from "../shared/types";

export type ReadingCategoryId = HanziCategoryId | "song";

export type ReadingVariant = "standard" | "song";
export type ReadingMode = "character" | "story";

export type ReadingCategory = Omit<HanziCategory, "id" | "icon"> & {
  id: ReadingCategoryId;
  icon: HanziCategory["icon"] | "music";
};

export type ReadingDialogLine = {
  id: string;
  /** i18n key under playground namespace for the speaker label (dialogues). */
  speakerKey?: string;
  /** The Chinese sentence for this line. */
  hanzi: string;
  /** i18n key under playground namespace for the line meaning (dialogues). */
  meaningKey?: string;
  /** Precomputed pinyin per character (songs). */
  pinyin?: string[];
  /** Precomputed zhuyin per character (songs). */
  zhuyin?: string[];
  /** Inline meaning (songs). */
  meaning?: LocalizedText;
};

export type ReadingStory = {
  id: string;
  locationId: ReadingCategoryId;
  /** i18n key under playground namespace for the story title (dialogues). */
  titleKey?: string;
  /** Inline title (songs). */
  title?: LocalizedText;
  /** Artist name (songs). */
  artist?: string;
  lines: ReadingDialogLine[];
};

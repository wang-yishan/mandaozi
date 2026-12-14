export type HanziCategoryId = "home" | "cafe";

export type HanziVocabItem = {
  /** Single Hanzi character to write. */
  char: string;
  /** i18n key under playground namespace for the item's meaning. */
  meaningKey: string;
};

export type HanziCategory = {
  id: HanziCategoryId;
  /** i18n key under playground namespace for the category name. */
  titleKey: string;
  /** i18n key under playground namespace for the category description. */
  descriptionKey: string;
  /** Lucide icon name used by the picker. */
  icon: "house" | "coffee";
  /** Representative character shown on the category card. */
  sampleChar: string;
  items: HanziVocabItem[];
};

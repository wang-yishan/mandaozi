/** Framework-agnostic playground domain types. */

export type HanziCategoryId = "home" | "cafe";

export type LocalizedText = {
  id: string;
  en: string;
};

export type HanziVocabItem = {
  /** Single Hanzi character. */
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
  /** Icon name used by the picker. */
  icon: "house" | "coffee";
  /** Representative character shown on the category card. */
  sampleChar: string;
  items: HanziVocabItem[];
};

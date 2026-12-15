import type { HanziCategoryId } from "../shared/types";

export type ReadingDialogLine = {
  id: string;
  /** i18n key under playground namespace for the speaker label. */
  speakerKey: string;
  /** The Chinese sentence for this line. */
  hanzi: string;
  /** i18n key under playground namespace for the line meaning. */
  meaningKey: string;
};

export type ReadingStory = {
  id: string;
  locationId: HanziCategoryId;
  /** i18n key under playground namespace for the story title. */
  titleKey: string;
  lines: ReadingDialogLine[];
};

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  afterBullets?: string[];
  note?: string;
};

export type LegalDocument = {
  meta: {
    title: string;
    description: string;
    updatedLabel: string;
    updatedDate: string;
    backToTop: string;
    closing?: string;
    tocLabel?: string;
    relatedLabel?: string;
    sectionsLabel?: string;
  };
  intro: string;
  sections: LegalSection[];
};

export type PlaygroundOptionId =
  | "writing"
  | "reading"
  | "listening"
  | "quiz"
  | "vocabulary";

export type PlaygroundOptionStatus = "ready" | "placeholder" | "coming-soon";

export type PlaygroundOptionIcon =
  | "penLine"
  | "bookOpen"
  | "headphones"
  | "listChecks"
  | "library";

export type PlaygroundOption = {
  id: PlaygroundOptionId;
  index: number;
  titleKey: string;
  descriptionKey: string;
  icon: PlaygroundOptionIcon;
  /** Path-only href (locale is applied by next-intl Link). Null = not navigable. */
  href: string | null;
  status: PlaygroundOptionStatus;
};

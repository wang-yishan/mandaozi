import type { PlaygroundOption } from "../types";

export const PLAYGROUND_OPTIONS: readonly PlaygroundOption[] = [
  {
    id: "writing",
    index: 1,
    titleKey: "menu.options.writing.title",
    descriptionKey: "menu.options.writing.description",
    icon: "penLine",
    href: "/playground/writing",
    status: "ready",
  },
  {
    id: "reading",
    index: 2,
    titleKey: "menu.options.reading.title",
    descriptionKey: "menu.options.reading.description",
    icon: "bookOpen",
    href: "/playground/reading",
    status: "ready",
  },
  {
    id: "listening",
    index: 3,
    titleKey: "menu.options.listening.title",
    descriptionKey: "menu.options.listening.description",
    icon: "headphones",
    href: "/playground/listening",
    status: "ready",
  },
  {
    id: "quiz",
    index: 4,
    titleKey: "menu.options.quiz.title",
    descriptionKey: "menu.options.quiz.description",
    icon: "listChecks",
    href: null,
    status: "coming-soon",
  },
  {
    id: "vocabulary",
    index: 5,
    titleKey: "menu.options.vocabulary.title",
    descriptionKey: "menu.options.vocabulary.description",
    icon: "library",
    href: null,
    status: "coming-soon",
  },
] as const;

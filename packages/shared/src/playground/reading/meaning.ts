import type { LocalizedText } from "../shared/types";
import type { ReadingDialogLine, ReadingStory } from "./types";

export type LocaleKey = "id" | "en";
export type TranslateFn = (key: string) => string;

export function resolveLocalizedText(
  text: LocalizedText | undefined,
  locale: LocaleKey,
): string | undefined {
  return text?.[locale];
}

export function resolveLineMeaning(
  line: Pick<ReadingDialogLine, "meaning" | "meaningKey">,
  locale: LocaleKey,
  t: TranslateFn,
): string {
  const inline = resolveLocalizedText(line.meaning, locale);
  if (inline) return inline;
  if (line.meaningKey) return t(line.meaningKey);
  return "";
}

export function resolveStoryTitle(
  story: Pick<ReadingStory, "title" | "titleKey" | "id">,
  locale: LocaleKey,
  t: TranslateFn,
): string {
  const inline = resolveLocalizedText(story.title, locale);
  if (inline) return inline;
  if (story.titleKey) return t(story.titleKey);
  return story.id;
}

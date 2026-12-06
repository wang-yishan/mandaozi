import type { DiscoverItem } from "../../../types/dashboard";

export const DEFAULT_DISCOVER_ITEMS: DiscoverItem[] = [
  {
    id: "hanzi-library",
    title: "Hanzi Library",
    description: "Explore characters, radicals, and meanings.",
    href: "/dashboard/dictionary/all",
    icon: "hanzi",
  },
  {
    id: "pronunciation-lab",
    title: "Pronunciation Lab",
    description: "Train tones, initials, and finals with feedback.",
    href: "/dashboard/practice/tone",
    icon: "pronunciation",
  },
  {
    id: "music",
    title: "Learn Through Music",
    description: "Pick up rhythm and vocabulary through songs.",
    href: "/features",
    icon: "music",
  },
  {
    id: "writing-practice",
    title: "Writing Practice",
    description: "Build stroke confidence and character memory.",
    href: "/features",
    icon: "writing",
  },
  {
    id: "vocabulary-explorer",
    title: "Vocabulary Explorer",
    description: "Discover useful words by topic and HSK level.",
    href: "/dashboard/dictionary/hsk1",
    icon: "vocabulary",
  },
  {
    id: "cultural-insights",
    title: "Cultural Insights",
    description: "Learn language through culture and context.",
    href: "/features",
    icon: "culture",
  },
];

export function buildDiscoverItems(
  items: DiscoverItem[] = DEFAULT_DISCOVER_ITEMS,
): DiscoverItem[] {
  return items;
}

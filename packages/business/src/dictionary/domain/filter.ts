export const DICTIONARY_FILTERS = ["All", "HSK1", "HSK2", "Favorites"] as const;
export type DictionaryFilter = (typeof DICTIONARY_FILTERS)[number];

export type DictionaryWordLike = {
  hanzi: string;
  pinyin: string;
  en: string;
  id: string;
  hsk: string;
};

export function normalizeDictionaryQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesDictionaryQuery(word: DictionaryWordLike, query: string): boolean {
  const qq = normalizeDictionaryQuery(query);
  if (!qq) return true;
  return (
    word.hanzi.includes(qq) ||
    word.pinyin.toLowerCase().includes(qq) ||
    word.en.toLowerCase().includes(qq) ||
    word.id.toLowerCase().includes(qq)
  );
}

export function matchesDictionaryFilter(
  word: DictionaryWordLike,
  filter: DictionaryFilter,
  favorites: readonly string[],
): boolean {
  if (filter === "All") return true;
  if (filter === "Favorites") return favorites.includes(word.hanzi);
  return word.hsk === filter;
}

export function filterDictionaryWords<T extends DictionaryWordLike>(
  words: readonly T[],
  options: {
    query: string;
    filter: DictionaryFilter;
    favorites: readonly string[];
  },
): T[] {
  return words.filter(
    (word) =>
      matchesDictionaryQuery(word, options.query) &&
      matchesDictionaryFilter(word, options.filter, options.favorites),
  );
}

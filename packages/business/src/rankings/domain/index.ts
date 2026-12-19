/** Sort by score desc, then userId for stable ordering. */
export function sortRankingEntries<T extends { userId: string; score: number }>(
  entries: T[],
): T[] {
  return [...entries].sort(
    (a, b) => b.score - a.score || a.userId.localeCompare(b.userId),
  );
}

export function assignRanks<T extends { userId: string; score: number }>(
  entries: T[],
): (T & { rank: number })[] {
  return sortRankingEntries(entries).map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

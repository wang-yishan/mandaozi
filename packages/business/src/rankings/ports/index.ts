import type { RankingEntry } from "../types";

export interface RankingReader {
  listTop(limit: number): Promise<RankingEntry[]>;
}

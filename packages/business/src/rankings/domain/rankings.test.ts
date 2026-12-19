import { describe, expect, it } from "bun:test";

import { assignRanks, sortRankingEntries } from "./index";

describe("rankings domain", () => {
  it("sorts by score desc then userId and assigns ranks", () => {
    const entries = [
      { userId: "b", score: 10 },
      { userId: "a", score: 10 },
      { userId: "c", score: 30 },
    ];

    expect(sortRankingEntries(entries).map((e) => e.userId)).toEqual(["c", "a", "b"]);
    expect(assignRanks(entries)).toEqual([
      { userId: "c", score: 30, rank: 1 },
      { userId: "a", score: 10, rank: 2 },
      { userId: "b", score: 10, rank: 3 },
    ]);
  });
});

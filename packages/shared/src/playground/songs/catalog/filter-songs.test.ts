import { describe, expect, it } from "bun:test";
import { filterSongs } from "./filter-songs";
import type { RegisteredSong } from "./types";

const songs: RegisteredSong[] = [
  {
    meta: {
      id: "song-a",
      title: { id: "情非得已", en: "Qing Fei De Yi" },
      artist: "Harlem Yu",
      categories: ["mandopop", "ost"],
      coverChar: "情",
    },
    data: {
      id: "song-a",
      title: { id: "情非得已", en: "Qing Fei De Yi" },
      artist: "Harlem Yu",
      lines: [
        {
          id: "song-a-01",
          hanzi: "难以忘记初次见你",
          pinyin: ["nán", "yǐ", "wàng", "jì", "chū", "cì", "jiàn", "nǐ"],
          meaning: { id: "Sulit lupa.", en: "Hard to forget." },
        },
      ],
    },
  },
  {
    meta: {
      id: "song-b",
      title: { id: "月亮代表我的心", en: "The Moon Represents My Heart" },
      artist: "Teresa Teng",
      categories: ["ballad"],
      coverChar: "月",
    },
    data: {
      id: "song-b",
      title: { id: "月亮代表我的心", en: "The Moon Represents My Heart" },
      artist: "Teresa Teng",
      lines: [
        {
          id: "song-b-01",
          hanzi: "你问我爱你有多深",
          pinyin: ["nǐ", "wèn", "wǒ", "ài", "nǐ", "yǒu", "duō", "shēn"],
          meaning: { id: "Kamu tanya.", en: "You ask me." },
        },
      ],
    },
  },
];

describe("filterSongs", () => {
  it("returns all songs when filter is empty", () => {
    expect(filterSongs(songs, {})).toHaveLength(2);
    expect(filterSongs(songs, { categories: [] })).toHaveLength(2);
  });

  it("filters by one or more categories", () => {
    expect(filterSongs(songs, { categories: ["ost"] }).map((s) => s.meta.id)).toEqual([
      "song-a",
    ]);
    expect(
      filterSongs(songs, { categories: ["ost", "ballad"] }).map((s) => s.meta.id),
    ).toEqual(["song-a", "song-b"]);
  });

  it("filters by query (title/artist/hanzi)", () => {
    expect(filterSongs(songs, { query: "teresa" }).map((s) => s.meta.id)).toEqual([
      "song-b",
    ]);
    expect(filterSongs(songs, { query: "月亮" }).map((s) => s.meta.id)).toEqual([
      "song-b",
    ]);
    expect(filterSongs(songs, { query: "难以忘记" }).map((s) => s.meta.id)).toEqual([
      "song-a",
    ]);
    expect(filterSongs(songs, { query: "zzz" })).toHaveLength(0);
  });

  it("combines categories and query", () => {
    expect(
      filterSongs(songs, { query: "harlem", categories: ["ost"] }),
    ).toHaveLength(1);
    expect(
      filterSongs(songs, { query: "harlem", categories: ["ballad"] }),
    ).toHaveLength(0);
  });
});

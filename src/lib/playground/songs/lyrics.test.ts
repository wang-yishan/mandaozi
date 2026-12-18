import { describe, expect, it } from "bun:test";

import {
  buildCleanLyricText,
  buildSongData,
  dedupeLyricPairs,
  parseRawLyrics,
} from "./lyrics";

const fakeSpellPort = {
  async spell(text: string): Promise<string[]> {
    // Fake pinyin per char (latin) to exercise alignment.
    const map: Record<string, string> = { 你: "nǐ", 好: "hǎo" };
    return Array.from(text).map((ch) => map[ch] ?? "");
  },
};

describe("lyrics parser", () => {
  it("parses pinyin+hanzi pairs and skips markers/repeats", () => {
    const raw = `nǐ hǎo
你好

-----
Repeat @@
(music)
zài jiàn
再见
`;
    const pairs = parseRawLyrics(raw);
    expect(pairs).toEqual([
      { pinyin: "nǐ hǎo", hanzi: "你好" },
      { pinyin: "zài jiàn", hanzi: "再见" },
    ]);
  });

  it("dedupes by hanzi keeping first occurrence", () => {
    const pairs = dedupeLyricPairs([
      { pinyin: "a", hanzi: "你好" },
      { pinyin: "b", hanzi: "你好" },
      { pinyin: "c", hanzi: "再见" },
    ]);
    expect(pairs.map((p) => p.hanzi)).toEqual(["你好", "再见"]);
  });

  it("builds song data with injected spell port and validates meanings", async () => {
    const { song, pairs } = await buildSongData({
      raw: "nǐ hǎo\n你好\n\nnǐ hǎo\n你好\n",
      translations: { 你好: { id: "Halo", en: "Hello" } },
      id: "test-song",
      title: { id: "T", en: "T" },
      artist: "A",
      spellPort: fakeSpellPort,
    });

    expect(pairs).toHaveLength(1);
    expect(song.lines).toHaveLength(1);
    expect(song.lines[0]).toEqual({
      id: "test-song-01",
      hanzi: "你好",
      pinyin: ["nǐ", "hǎo"],
      meaning: { id: "Halo", en: "Hello" },
    });
  });

  it("builds clean readable text", () => {
    const text = buildCleanLyricText(
      { title: { id: "情非得已", en: "Qing Fei De Yi" }, artist: "Harlem Yu" },
      [{ pinyin: "nǐ hǎo", hanzi: "你好" }],
    );
    expect(text).toContain("情非得已 (Qing Fei De Yi)");
    expect(text).toContain("Harlem Yu");
    expect(text).toContain("nǐ hǎo\n你好");
  });
});

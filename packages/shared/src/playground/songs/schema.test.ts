import { describe, expect, it } from "bun:test";

import songJson from "./catalog/qing-fei-de-yi/song.json";
import { songDataSchema, songTranslationMapSchema } from "./schema";

describe("song schema", () => {
  it("accepts the generated qing-fei-de-yi json", () => {
    const parsed = songDataSchema.parse(songJson);
    expect(parsed.id).toBe("qing-fei-de-yi");
    expect(parsed.lines.length).toBeGreaterThan(0);
  });

  it("rejects malformed song data", () => {
    expect(() => songDataSchema.parse({ id: "x" })).toThrow();
  });

  it("validates translation maps", () => {
    expect(
      songTranslationMapSchema.parse({ 你好: { id: "Halo", en: "Hello" } }),
    ).toBeTruthy();
    expect(() =>
      songTranslationMapSchema.parse({ 你好: { id: "", en: "Hello" } }),
    ).toThrow();
  });
});

import { describe, expect, it } from "bun:test";

import { resolveLineMeaning, resolveStoryTitle } from "./meaning";

const t = (key: string) => `t:${key}`;

describe("reading meaning resolution", () => {
  it("prefers inline localized meaning", () => {
    expect(
      resolveLineMeaning(
        { meaning: { id: "Halo", en: "Hello" }, meaningKey: "k" },
        "id",
        t,
      ),
    ).toBe("Halo");
  });

  it("falls back to i18n key", () => {
    expect(resolveLineMeaning({ meaningKey: "reading.x" }, "en", t)).toBe(
      "t:reading.x",
    );
  });

  it("resolves story title with fallback", () => {
    expect(
      resolveStoryTitle(
        { id: "s1", title: { id: "Judul", en: "Title" } },
        "en",
        t,
      ),
    ).toBe("Title");
    expect(
      resolveStoryTitle({ id: "s1", titleKey: "reading.title" }, "id", t),
    ).toBe("t:reading.title");
    expect(resolveStoryTitle({ id: "s1" }, "id", t)).toBe("s1");
  });
});

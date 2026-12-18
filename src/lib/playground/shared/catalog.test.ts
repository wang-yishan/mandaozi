import { describe, expect, it } from "bun:test";

import { getAdjacentItems, getCategoryById } from "./catalog";
import { HANZI_CATEGORIES } from "./hanzi-vocab";

describe("playground catalog", () => {
  it("finds a category by id", () => {
    expect(getCategoryById(HANZI_CATEGORIES, "home")?.titleKey).toBe(
      "vocab.categories.home.title",
    );
    expect(getCategoryById(HANZI_CATEGORIES, "cafe")?.id).toBe("cafe");
  });

  it("returns adjacent items for navigation", () => {
    const items = [
      { char: "一", meaningKey: "m.one" },
      { char: "二", meaningKey: "m.two" },
      { char: "三", meaningKey: "m.three" },
    ];
    expect(getAdjacentItems(items, "一")).toEqual({
      index: 0,
      prev: null,
      next: items[1],
    });
    expect(getAdjacentItems(items, "二")).toEqual({
      index: 1,
      prev: items[0],
      next: items[2],
    });
    expect(getAdjacentItems(items, "三")).toEqual({
      index: 2,
      prev: items[1],
      next: null,
    });
  });
});

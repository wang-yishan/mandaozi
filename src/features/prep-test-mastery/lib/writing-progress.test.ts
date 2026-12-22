import { describe, expect, it } from "bun:test";
import {
  countDone,
  createWritingProgress,
  getNote,
  isDone,
  parseStoredProgress,
  setNote,
  toggleDone,
  withUpdatedAt,
} from "./writing-progress";

describe("writing progress", () => {
  it("starts empty", () => {
    const p = createWritingProgress();
    expect(p.doneChars).toEqual([]);
    expect(p.notes).toEqual({});
    expect(p.updatedAt).toBeUndefined();
  });

  it("toggles a character done and undone without duplicates", () => {
    let p = createWritingProgress();
    p = toggleDone(p, "爱");
    expect(isDone(p, "爱")).toBe(true);
    expect(p.doneChars).toEqual(["爱"]);

    p = toggleDone(p, "爱");
    expect(isDone(p, "爱")).toBe(false);
    expect(p.doneChars).toEqual([]);

    p = toggleDone(p, "爱", true);
    p = toggleDone(p, "爱", true);
    expect(p.doneChars).toEqual(["爱"]);
  });

  it("tracks done state independently per character", () => {
    let p = createWritingProgress();
    p = toggleDone(p, "爱");
    p = toggleDone(p, "八");
    expect(isDone(p, "爱")).toBe(true);
    expect(isDone(p, "八")).toBe(true);
    expect(isDone(p, "爸")).toBe(false);
  });

  it("saves, updates, and clears notes per character", () => {
    let p = createWritingProgress();
    p = setNote(p, "爱", "ingat goresan ke-2");
    expect(getNote(p, "爱")).toBe("ingat goresan ke-2");

    p = setNote(p, "爱", "catatan baru");
    expect(getNote(p, "爱")).toBe("catatan baru");

    p = setNote(p, "八", "delapan");
    expect(getNote(p, "爱")).toBe("catatan baru");
    expect(getNote(p, "八")).toBe("delapan");

    p = setNote(p, "爱", "   ");
    expect(getNote(p, "爱")).toBe("");
    expect("爱" in p.notes).toBe(false);
  });

  it("counts unique done chars within a character list", () => {
    let p = createWritingProgress();
    p = toggleDone(p, "爸");
    // "爸" appears twice in the pool (e.g. 爸爸) but counts as one character.
    expect(countDone(p, ["爸", "爸", "妈", "你"])).toEqual({
      done: 1,
      total: 3,
    });
  });

  it("parses valid stored progress", () => {
    const raw = JSON.stringify({
      doneChars: ["爱", "八", "爱", 123],
      notes: { 爱: "mudah", 八: "ok", "": "bad", 坏: 1 },
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(parseStoredProgress(raw)).toEqual({
      doneChars: ["爱", "八"],
      notes: { 爱: "mudah", 八: "ok" },
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
  });

  it("falls back safely on invalid storage", () => {
    expect(parseStoredProgress(null)).toEqual(createWritingProgress());
    expect(parseStoredProgress("")).toEqual(createWritingProgress());
    expect(parseStoredProgress("not-json")).toEqual(createWritingProgress());
    expect(parseStoredProgress("[]")).toEqual(createWritingProgress());
    expect(parseStoredProgress('"hi"')).toEqual(createWritingProgress());
  });

  it("attaches updatedAt without mutating other fields", () => {
    let p = createWritingProgress();
    p = toggleDone(p, "爱");
    const stamped = withUpdatedAt(p, "2026-02-01T00:00:00.000Z");
    expect(stamped.updatedAt).toBe("2026-02-01T00:00:00.000Z");
    expect(stamped.doneChars).toEqual(["爱"]);
    expect(p.updatedAt).toBeUndefined();
  });
});

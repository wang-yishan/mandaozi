import { describe, expect, it } from "bun:test";
import {
  filterCommunities,
  isCommunityNameTaken,
  normalizeCommunityName,
} from "@mandaozi/business/communities";
import type { CommunityDTO } from "@mandaozi/shared";
import {
  createCommunitySchema,
  createDiscussionSchema,
} from "@mandaozi/shared";

const base: CommunityDTO = {
  id: "c1",
  name: "Hanzi Nerds",
  tag: "hanzi",
  description: "Learn hanzi",
  about: "About",
  focus: ["writing", "vocabulary"],
  languages: ["id"],
  color: "#000",
  memberCount: 10,
  joined: false,
  rules: ["Be kind"],
  founders: [{ name: "Lina", role: "Host" }],
  contact: { email: "a@b.com", phone: "" },
  links: [],
  createdAt: new Date().toISOString(),
};

describe("community rules", () => {
  it("normalizes and detects duplicate names", () => {
    expect(normalizeCommunityName("  Hanzi   Nerds ")).toBe("hanzi nerds");
    expect(isCommunityNameTaken("hanzi nerds", [base])).toBe(true);
    expect(isCommunityNameTaken("HSK Sprint", [base])).toBe(false);
  });

  it("filters by focus and search", () => {
    const list = [
      base,
      {
        ...base,
        id: "c2",
        name: "HSK Sprint",
        tag: "hsk",
        focus: ["hsk"] as CommunityDTO["focus"],
      },
    ];
    expect(filterCommunities(list, { focus: "hsk" }).map((c) => c.id)).toEqual([
      "c2",
    ]);
    expect(
      filterCommunities(list, { search: "nerds", focus: "all" }).map(
        (c) => c.id,
      ),
    ).toEqual(["c1"]);
    expect(
      filterCommunities(list, { search: "writing", focus: "all" }).map(
        (c) => c.id,
      ),
    ).toEqual(["c1"]);
  });

  it("validates create community input", () => {
    const ok = createCommunitySchema.safeParse({
      name: "My Clan",
      description: "A place to learn together.",
      rules: ["Be kind"],
      contact: { email: "ok@example.com", phone: "" },
      founders: [{ name: "Ayu", role: "Host" }],
      focus: ["speaking"],
    });
    expect(ok.success).toBe(true);

    const bad = createCommunitySchema.safeParse({
      name: "ab",
      description: "short",
      rules: [],
      contact: { email: "nope", phone: "" },
      founders: [],
      focus: [],
    });
    expect(bad.success).toBe(false);
  });

  it("validates discussion input", () => {
    expect(
      createDiscussionSchema.safeParse({ title: "Halo", body: "Ini isi" })
        .success,
    ).toBe(true);
    expect(
      createDiscussionSchema.safeParse({ title: "Hi", body: "" }).success,
    ).toBe(false);
  });
});

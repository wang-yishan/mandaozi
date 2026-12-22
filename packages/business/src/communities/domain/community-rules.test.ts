import { describe, expect, it } from "bun:test";
import type { CommunityDTO } from "@mandaozi/shared";
import {
  filterCommunities,
  isCommunityNameTaken,
  normalizeCommunityName,
  sortCommunities,
} from "./community-rules";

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

describe("community domain rules", () => {
  it("normalizes names and detects duplicates", () => {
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
  });

  it("sorts joined first then by memberCount", () => {
    const list = [
      { ...base, id: "a", joined: false, memberCount: 500 },
      { ...base, id: "b", joined: true, memberCount: 10 },
      { ...base, id: "c", joined: false, memberCount: 100 },
    ];
    expect(sortCommunities(list).map((c) => c.id)).toEqual(["b", "a", "c"]);
  });
});

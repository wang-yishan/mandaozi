import { describe, expect, it } from "bun:test";
import type {
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
} from "@mandaozi/shared";
import { buildPreviewFeed, filterPreviewFeed } from "./preview-feed";

const communities: CommunityDTO[] = [
  {
    id: "c1",
    name: "Hanzi Nerds",
    tag: "hanzi",
    description: "desc",
    about: "about",
    focus: ["writing"],
    color: "#111",
    memberCount: 10,
    joined: false,
    rules: [],
    founders: [{ name: "A", role: "Host" }],
    contact: { email: "a@b.com", phone: "" },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "c2",
    name: "HSK Sprint",
    tag: "hsk",
    description: "desc2",
    about: "about2",
    focus: ["hsk"],
    color: "#222",
    memberCount: 20,
    joined: false,
    rules: [],
    founders: [{ name: "B", role: "Host" }],
    contact: { email: "b@b.com", phone: "" },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const discussions: CommunityDiscussionDTO[] = [
  {
    id: "d1",
    communityId: "c1",
    title: "T1",
    body: "B1",
    author: "A",
    handle: "@a",
    time: "1j",
    createdAt: "2026-01-01T00:00:00.000Z",
    likes: 1,
    liked: false,
    replies: [],
  },
];

const events: CommunityEventDTO[] = [
  {
    id: "e1",
    communityId: "c2",
    title: "E1",
    date: "2026-02-01T00:00:00.000Z",
    description: "event",
    going: false,
    goingCount: 3,
  },
];

describe("preview feed (domain)", () => {
  it("builds a deterministic read-only feed", () => {
    const feed = buildPreviewFeed({ communities, discussions, events });
    expect(feed.length).toBeGreaterThan(0);
    expect(feed.some((i) => i.kind === "discussion")).toBe(true);
    expect(feed.some((i) => i.kind === "spotlight")).toBe(true);
    expect(feed.some((i) => i.kind === "event")).toBe(true);
    // deterministic
    expect(buildPreviewFeed({ communities, discussions, events })).toEqual(
      feed,
    );
  });

  it("filters by topic across item kinds", () => {
    const feed = buildPreviewFeed({ communities, discussions, events });
    const hskOnly = filterPreviewFeed(feed, "hsk");
    expect(hskOnly.length).toBeGreaterThan(0);
    expect(hskOnly.every((i) => i.focus.includes("hsk"))).toBe(true);
    expect(filterPreviewFeed(feed, "all")).toEqual(feed);
  });

  it("does not mutate source arrays", () => {
    const copy = JSON.parse(
      JSON.stringify({ communities, discussions, events }),
    );
    buildPreviewFeed({ communities, discussions, events });
    expect({ communities, discussions, events }).toEqual(copy);
  });
});

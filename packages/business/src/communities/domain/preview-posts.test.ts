import { describe, expect, it } from "bun:test";
import type { CommunityDiscussionDTO, CommunityDTO } from "@mandaozi/shared";
import {
  buildPreviewPosts,
  rankPreviewPosts,
  searchPreviewPosts,
} from "./preview-posts";

const communities: CommunityDTO[] = [
  {
    id: "c1",
    name: "Hanzi Nerds",
    tag: "hanzi",
    description: "desc",
    about: "about",
    focus: ["writing"],
    languages: ["id"],
    color: "#111",
    memberCount: 10,
    joined: false,
    rules: [],
    founders: [{ name: "A", role: "Host" }],
    contact: { email: "a@b.com", phone: "" },
    links: [],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "c2",
    name: "HSK Sprint",
    tag: "hsk",
    description: "desc2",
    about: "about2",
    focus: ["hsk"],
    languages: ["id"],
    color: "#222",
    memberCount: 20,
    joined: false,
    rules: [],
    founders: [{ name: "B", role: "Host" }],
    contact: { email: "b@b.com", phone: "" },
    links: [],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const discussions: CommunityDiscussionDTO[] = [
  {
    id: "d-old-popular",
    communityId: "c1",
    title: "Old popular",
    body: "Radical tips body",
    author: "A",
    handle: "@a",
    time: "3d",
    createdAt: "2026-05-07T10:00:00.000Z",
    likes: 100,
    liked: false,
    saved: false,
    replies: [],
  },
  {
    id: "d-today-low",
    communityId: "c2",
    title: "Today low",
    body: "HSK reading body",
    author: "B",
    handle: "@b",
    time: "1h",
    createdAt: "2026-05-10T08:00:00.000Z",
    likes: 2,
    liked: true,
    saved: false,
    replies: [],
  },
  {
    id: "d-today-high",
    communityId: "c1",
    title: "Today high",
    body: "Stroke order body",
    author: "C",
    handle: "@c",
    time: "2h",
    createdAt: "2026-05-10T07:00:00.000Z",
    likes: 21,
    liked: false,
    saved: true,
    replies: [{ id: "r1", author: "X", body: "ok", time: "1h" }],
  },
  {
    id: "d-recent-mid",
    communityId: "c2",
    title: "Yesterday mid",
    body: "Listening drill body",
    author: "D",
    handle: "@d",
    time: "1d",
    createdAt: "2026-05-09T12:00:00.000Z",
    likes: 15,
    liked: false,
    saved: false,
    replies: [],
  },
];

const NOW = new Date("2026-05-10T12:00:00.000Z");

describe("preview posts (domain)", () => {
  it("builds posts joined with community data and skips orphans", () => {
    const posts = buildPreviewPosts({
      communities,
      discussions: [
        ...discussions,
        { ...discussions[0], id: "orphan", communityId: "missing" },
      ],
    });
    expect(posts).toHaveLength(4);
    const item = posts.find((p) => p.id === "d-today-high");
    expect(item?.communityName).toBe("Hanzi Nerds");
    expect(item?.communityTag).toBe("hanzi");
    expect(item?.replies).toBe(1);
  });

  it("ranks today's posts first, then likes dominate, with age decay for older posts", () => {
    const ranked = rankPreviewPosts(
      buildPreviewPosts({ communities, discussions }),
      {
        now: NOW,
      },
    );
    expect(ranked.map((p) => p.id)).toEqual([
      "d-today-high", // today, 21 likes
      "d-today-low", // today, 2 likes (today beats old popular)
      "d-old-popular", // old but very high likes (score 100/4)
      "d-recent-mid", // yesterday, 15 likes (score 15/2)
    ]);
  });

  it("is deterministic for ties (createdAt desc, then id asc)", () => {
    const tied: CommunityDiscussionDTO[] = [
      {
        ...discussions[0],
        id: "b",
        createdAt: "2026-05-10T09:00:00.000Z",
        likes: 5,
      },
      {
        ...discussions[0],
        id: "a",
        createdAt: "2026-05-10T09:00:00.000Z",
        likes: 5,
      },
      {
        ...discussions[0],
        id: "c",
        createdAt: "2026-05-10T10:00:00.000Z",
        likes: 5,
      },
    ];
    const ranked = rankPreviewPosts(
      buildPreviewPosts({ communities, discussions: tied }),
      {
        now: NOW,
      },
    );
    expect(ranked.map((p) => p.id)).toEqual(["c", "a", "b"]);
  });

  it("searches post text only (title + body) and never matches group/author", () => {
    const posts = buildPreviewPosts({ communities, discussions });

    expect(searchPreviewPosts(posts, "stroke").map((p) => p.id)).toEqual([
      "d-today-high",
    ]);
    expect(searchPreviewPosts(posts, "RADICAL tips").map((p) => p.id)).toEqual([
      "d-old-popular",
    ]);
    // multi-term AND across title+body
    expect(searchPreviewPosts(posts, "today reading").map((p) => p.id)).toEqual(
      ["d-today-low"],
    );

    // must NOT match community name/tag/author/handle
    expect(searchPreviewPosts(posts, "Hanzi Nerds")).toEqual([]);
    expect(searchPreviewPosts(posts, "hsk-sprint")).toEqual([]);
    expect(searchPreviewPosts(posts, "@a")).toEqual([]);

    expect(searchPreviewPosts(posts, "")).toHaveLength(posts.length);
    expect(searchPreviewPosts(posts, "   ")).toHaveLength(posts.length);
  });

  it("does not mutate source arrays", () => {
    const source = { communities, discussions };
    const copy = JSON.parse(JSON.stringify(source));
    rankPreviewPosts(buildPreviewPosts(source), { now: NOW });
    searchPreviewPosts(buildPreviewPosts(source), "stroke");
    expect(source).toEqual(copy);
  });
});

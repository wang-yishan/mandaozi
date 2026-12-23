import { describe, expect, it } from "bun:test";
import type { CommunityDiscussionDTO, CommunityDTO } from "@mandaozi/shared";
import { listPreviewGroups, listPreviewPosts } from "./preview-use-cases";

const communities: CommunityDTO[] = [
  {
    id: "c1",
    name: "Hanzi",
    tag: "hanzi",
    description: "writing group",
    about: "a",
    focus: ["writing"],
    languages: ["id"],
    color: "#000",
    memberCount: 5,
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
    tag: "hsk-sprint",
    description: "exam prep",
    about: "a",
    focus: ["hsk"],
    languages: ["id"],
    color: "#111",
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
    id: "d1",
    communityId: "c2",
    title: "Listening tips",
    body: "Try shadowing daily",
    author: "A",
    handle: "@a",
    time: "1j",
    createdAt: "2026-05-10T09:00:00.000Z",
    likes: 10,
    liked: false,
    saved: false,
    replies: [],
  },
  {
    id: "d2",
    communityId: "c1",
    title: "Stroke order",
    body: "Radicals first",
    author: "B",
    handle: "@b",
    time: "2j",
    createdAt: "2026-05-10T08:00:00.000Z",
    likes: 2,
    liked: false,
    saved: false,
    replies: [],
  },
];

const source = {
  getPreviewSnapshot: async () => ({ communities, discussions }),
};

describe("preview use cases", () => {
  it("lists groups using directory filter/sort rules", async () => {
    const all = await listPreviewGroups({ source }, {});
    expect(all.map((c) => c.id)).toEqual(["c2", "c1"]); // memberCount desc

    const hskOnly = await listPreviewGroups({ source }, { focus: "hsk" });
    expect(hskOnly.map((c) => c.id)).toEqual(["c2"]);

    const bySearch = await listPreviewGroups({ source }, { search: "writing" });
    expect(bySearch.map((c) => c.id)).toEqual(["c1"]);
  });

  it("lists ranked posts and searches by post text only", async () => {
    const posts = await listPreviewPosts(
      { source },
      { now: new Date("2026-05-10T12:00:00.000Z") },
    );
    expect(posts.map((p) => p.id)).toEqual(["d1", "d2"]); // likes dominate

    const searched = await listPreviewPosts(
      { source },
      { query: "radicals", now: new Date("2026-05-10T12:00:00.000Z") },
    );
    expect(searched.map((p) => p.id)).toEqual(["d2"]);

    // does not match community name
    const byGroup = await listPreviewPosts(
      { source },
      { query: "HSK Sprint", now: new Date("2026-05-10T12:00:00.000Z") },
    );
    expect(byGroup).toEqual([]);
  });
});

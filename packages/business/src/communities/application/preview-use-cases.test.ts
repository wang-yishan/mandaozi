import { describe, expect, it } from "bun:test";
import type {
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
} from "@mandaozi/shared";
import { getPreviewFeed } from "./preview-use-cases";

const communities: CommunityDTO[] = [
  {
    id: "c1",
    name: "Hanzi",
    tag: "hanzi",
    description: "d",
    about: "a",
    focus: ["writing"],
    languages: ["id"],
    color: "#000",
    memberCount: 1,
    joined: false,
    rules: [],
    founders: [{ name: "A", role: "Host" }],
    contact: { email: "a@b.com", phone: "" },
    links: [],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];
const discussions: CommunityDiscussionDTO[] = [
  {
    id: "d1",
    communityId: "c1",
    title: "T",
    body: "B",
    author: "A",
    handle: "@a",
    time: "1j",
    createdAt: "2026-01-01T00:00:00.000Z",
    likes: 0,
    liked: false,
    saved: false,
    replies: [],
  },
];
const events: CommunityEventDTO[] = [];

describe("getPreviewFeed use case", () => {
  it("returns read-only feed from source", async () => {
    const feed = await getPreviewFeed({
      source: {
        listPreviewCommunities: async () => communities,
        listPreviewDiscussions: async () => discussions,
        listPreviewEvents: async () => events,
      },
    });
    expect(feed.length).toBeGreaterThan(0);
    expect(feed.find((i) => i.kind === "discussion")?.title).toBe("T");
  });

  it("applies topic filter", async () => {
    const feed = await getPreviewFeed(
      {
        source: {
          listPreviewCommunities: async () => communities,
          listPreviewDiscussions: async () => discussions,
          listPreviewEvents: async () => events,
        },
      },
      { topic: "hsk" },
    );
    expect(feed.every((i) => i.focus.includes("hsk"))).toBe(true);
  });
});

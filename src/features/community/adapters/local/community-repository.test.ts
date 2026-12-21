import { describe, expect, it } from "bun:test";
import { createLocalCommunityRepository } from "./community-repository";
import { createMemoryStorage } from "./storage";

function makeRepo() {
  return createLocalCommunityRepository({
    storage: createMemoryStorage(),
    latencyMs: 0,
    storageKey: "test-community",
  });
}

const validInput = {
  name: "Mandarin Morning",
  description: "Latihan pagi bareng sebelum kerja.",
  rules: ["Saling sopan", "Fokus belajar"],
  contact: { email: "morning@example.com", phone: "" },
  founders: [{ name: "Ayu", role: "Host" }],
  focus: ["speaking"] as const,
  about: "Komunitas kecil untuk latihan rutin.",
};

describe("community repository (local)", () => {
  it("lists seeded communities and filters by search/focus", async () => {
    const repo = makeRepo();
    const all = await repo.listCommunities();
    expect(all.length).toBeGreaterThan(0);

    const hsk = await repo.listCommunities({ search: "HSK", focus: "all" });
    expect(hsk.some((c) => c.name.includes("HSK"))).toBe(true);

    const speaking = await repo.listCommunities({ focus: "speaking" });
    expect(speaking.length).toBeGreaterThan(0);
    expect(speaking.every((c) => c.focus.includes("speaking"))).toBe(true);
  });

  it("creates a community and can retrieve it", async () => {
    const repo = makeRepo();
    const created = await repo.createCommunity(validInput);
    expect(created.id).toBeTruthy();
    expect(created.name).toBe("Mandarin Morning");
    expect(created.joined).toBe(true);
    expect(created.memberCount).toBeGreaterThanOrEqual(1);

    const found = await repo.getCommunity(created.id);
    expect(found?.name).toBe("Mandarin Morning");

    const list = await repo.listCommunities({ search: "Morning" });
    expect(list.some((c) => c.id === created.id)).toBe(true);
  });

  it("rejects duplicate community name", async () => {
    const repo = makeRepo();
    await repo.createCommunity(validInput);
    await expect(repo.createCommunity(validInput)).rejects.toThrow(
      "already taken",
    );
  });

  it("join and leave updates membership state", async () => {
    const repo = makeRepo();
    const target = (await repo.listCommunities()).find((c) => !c.joined);
    if (!target) throw new Error("expected an unjoined community");
    const id = target.id;
    const before = target.memberCount;

    const joined = await repo.joinCommunity(id);
    expect(joined.joined).toBe(true);
    expect(joined.memberCount).toBe(before + 1);

    const joinedAgain = await repo.joinCommunity(id);
    expect(joinedAgain.memberCount).toBe(before + 1); // idempotent

    const left = await repo.leaveCommunity(id);
    expect(left.joined).toBe(false);
    expect(left.memberCount).toBe(before);

    const members = await repo.listMembers(id);
    expect(members.some((m) => m.handle === "@you")).toBe(false);
  });

  it("creates discussion, toggles like, and adds reply", async () => {
    const repo = makeRepo();
    const community = (await repo.listCommunities())[0];
    if (!community) throw new Error("expected seeded community");
    const created = await repo.createDiscussion(community.id, {
      title: "Tips nada ke-3",
      body: "Ada yang punya cara latihan nada ketiga?",
    });
    expect(created.title).toBe("Tips nada ke-3");
    expect(created.likes).toBe(0);

    const liked = await repo.toggleDiscussionLike(created.id);
    expect(liked.liked).toBe(true);
    expect(liked.likes).toBe(1);

    const unliked = await repo.toggleDiscussionLike(created.id);
    expect(unliked.liked).toBe(false);
    expect(unliked.likes).toBe(0);

    const replied = await repo.addReply(created.id, {
      body: "Coba dengar lagu pelan-pelan.",
    });
    expect(replied.replies.length).toBe(1);
    expect(replied.replies[0]?.body).toContain("lagu");

    const list = await repo.listDiscussions(community.id);
    expect(list[0]?.id).toBe(created.id);
  });

  it("toggles event going state", async () => {
    const repo = makeRepo();
    const community = (await repo.listCommunities())[0];
    if (!community) throw new Error("expected seeded community");
    const events = await repo.listEvents(community.id);
    expect(events.length).toBeGreaterThan(0);

    const event = events[0];
    if (!event) throw new Error("expected seeded event");
    const before = event.goingCount;
    const toggled = await repo.toggleEventGoing(event.id);
    expect(toggled.going).toBe(!event.going);
    expect(toggled.goingCount).toBe(before + (toggled.going ? 1 : -1));

    const toggledBack = await repo.toggleEventGoing(event.id);
    expect(toggledBack.going).toBe(event.going);
    expect(toggledBack.goingCount).toBe(before);
  });
});

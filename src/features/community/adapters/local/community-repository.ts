import type {
  CommunityPreviewSource,
  CommunityRepository,
} from "@mandaozi/business/communities";
import {
  filterCommunities,
  isCommunityNameTaken,
  sortCommunities,
} from "@mandaozi/business/communities";
import type {
  ClockPort,
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
  CommunityListFilter,
  CommunityMemberDTO,
  CreateCommunityInput,
  CreateDiscussionInput,
  IdGeneratorPort,
  KeyValueStoragePort,
  ReplyInput,
} from "@mandaozi/shared";
import {
  communityLanguageValues,
  communityLinkSchema,
  createCommunitySchema,
  createDiscussionSchema,
  replySchema,
} from "@mandaozi/shared";
import {
  SEED_COMMUNITIES,
  SEED_DISCUSSIONS,
  SEED_EVENTS,
  SEED_MEMBERS,
} from "./seed";
import { getBrowserStorage, loadJson, saveJson } from "./storage";

const STORAGE_KEY = "mandaozi-community-v1";
const DEFAULT_LATENCY_MS = 120;

type CommunityState = {
  communities: CommunityDTO[];
  members: CommunityMemberDTO[];
  discussions: CommunityDiscussionDTO[];
  events: CommunityEventDTO[];
};

export type LocalCommunityRepositoryOptions = {
  storage?: KeyValueStoragePort;
  storageKey?: string;
  latencyMs?: number;
  clock?: ClockPort;
  ids?: IdGeneratorPort;
};

function clone<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function initialState(): CommunityState {
  return {
    communities: clone(SEED_COMMUNITIES),
    members: clone(SEED_MEMBERS),
    discussions: clone(SEED_DISCUSSIONS),
    events: clone(SEED_EVENTS),
  };
}

function pickColor(seed: string): string {
  const palette = [
    "#E85D4A",
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#14B8A6",
    "#F97316",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++)
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return palette[Math.abs(hash) % palette.length] ?? "#3B82F6";
}

function slugTag(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 18);
  return base || "community";
}

function makeId(ids: IdGeneratorPort | undefined, prefix: string): string {
  if (ids) return ids.next(prefix);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function createLocalCommunityRepository(
  options: LocalCommunityRepositoryOptions = {},
): CommunityRepository & CommunityPreviewSource {
  const storage = options.storage ?? getBrowserStorage();
  const storageKey = options.storageKey ?? STORAGE_KEY;
  const latencyMs = options.latencyMs ?? DEFAULT_LATENCY_MS;
  const clock = options.clock;
  const ids = options.ids;

  const nowIso = () =>
    clock ? clock.now().toISOString() : new Date().toISOString();

  function normalizeLinks(value: unknown): CommunityDTO["links"] {
    if (!Array.isArray(value)) return [];
    const links: CommunityDTO["links"] = [];
    for (const item of value) {
      const parsed = communityLinkSchema.safeParse(item);
      if (parsed.success) links.push(parsed.data);
      if (links.length >= 6) break;
    }
    return links;
  }

  function normalizeLanguages(value: unknown): CommunityDTO["languages"] {
    if (!Array.isArray(value)) return ["id"];
    const allowed = new Set(communityLanguageValues);
    const languages = value.filter(
      (item): item is CommunityDTO["languages"][number] =>
        typeof item === "string" &&
        allowed.has(item as CommunityDTO["languages"][number]),
    );
    return languages.length > 0 ? languages.slice(0, 3) : ["id"];
  }

  function normalizeState(state: CommunityState): CommunityState {
    return {
      ...state,
      communities: state.communities.map((community) => ({
        ...community,
        links: normalizeLinks((community as { links?: unknown }).links),
        languages: normalizeLanguages(
          (community as { languages?: unknown }).languages,
        ),
      })),
      discussions: state.discussions.map((discussion) => ({
        ...discussion,
        saved: Boolean((discussion as { saved?: unknown }).saved),
      })),
    };
  }

  async function getState(): Promise<CommunityState> {
    const state = await loadJson<CommunityState>(
      storage,
      storageKey,
      initialState(),
    );
    if (
      !Array.isArray(state.communities) ||
      !Array.isArray(state.discussions)
    ) {
      return initialState();
    }
    return normalizeState(state);
  }

  async function setState(state: CommunityState): Promise<void> {
    await saveJson(storage, storageKey, state);
  }

  function ensureCommunity(state: CommunityState, id: string): CommunityDTO {
    const found = state.communities.find((c) => c.id === id);
    if (!found) throw new Error("Community not found.");
    return found;
  }

  function ensureDiscussion(
    state: CommunityState,
    id: string,
  ): CommunityDiscussionDTO {
    const found = state.discussions.find((d) => d.id === id);
    if (!found) throw new Error("Discussion not found.");
    return found;
  }

  function ensureEvent(state: CommunityState, id: string): CommunityEventDTO {
    const found = state.events.find((e) => e.id === id);
    if (!found) throw new Error("Event not found.");
    return found;
  }

  return {
    async listCommunities(filter?: CommunityListFilter) {
      await delay(latencyMs);
      const state = await getState();
      return clone(
        sortCommunities(filterCommunities(state.communities, filter ?? {})),
      );
    },

    async getCommunity(id: string) {
      await delay(latencyMs);
      const state = await getState();
      return clone(state.communities.find((c) => c.id === id) ?? null);
    },

    async listMembers(communityId: string) {
      await delay(latencyMs);
      const state = await getState();
      return clone(state.members.filter((m) => m.communityId === communityId));
    },

    async createCommunity(input: CreateCommunityInput) {
      await delay(Math.max(latencyMs, 200));
      const parsed = createCommunitySchema.parse(input);
      const state = await getState();
      if (isCommunityNameTaken(parsed.name, state.communities)) {
        throw new Error("That community name is already taken.");
      }
      const id = makeId(ids, "c");
      const createdAt = nowIso();
      const community: CommunityDTO = {
        id,
        name: parsed.name,
        tag: slugTag(parsed.name),
        description: parsed.description,
        about: parsed.about || parsed.description,
        focus: parsed.focus,
        languages: parsed.languages,
        color: pickColor(parsed.name),
        memberCount: Math.max(1, parsed.founders.length),
        joined: true,
        rules: parsed.rules,
        founders: parsed.founders.map((f) => ({
          name: f.name,
          role: f.role || "Founder",
        })),
        contact: {
          email: parsed.contact.email,
          phone: parsed.contact.phone || "",
        },
        links: parsed.links,
        createdAt,
      };
      const foundersAsMembers: CommunityMemberDTO[] = parsed.founders.map(
        (f, i) => ({
          id: makeId(ids, "m"),
          communityId: id,
          name: f.name,
          handle: `@${
            f.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "")
              .slice(0, 12) || "founder"
          }${i > 0 ? i : ""}`,
          role: i === 0 ? "founder" : "admin",
          joinedAt: createdAt,
          avatarSeed: f.name || `founder-${i}`,
        }),
      );
      const hasYou = foundersAsMembers.some((m) => m.handle === "@you");
      const you: CommunityMemberDTO = {
        id: makeId(ids, "m"),
        communityId: id,
        name: "You",
        handle: "@you",
        role: "member",
        joinedAt: createdAt,
        avatarSeed: "you",
      };
      state.communities.unshift(community);
      state.members.push(...foundersAsMembers, ...(hasYou ? [] : [you]));
      if (!hasYou) community.memberCount = foundersAsMembers.length + 1;
      await setState(state);
      return clone(community);
    },

    async joinCommunity(id: string) {
      await delay(latencyMs);
      const state = await getState();
      const community = ensureCommunity(state, id);
      if (!community.joined) {
        community.joined = true;
        community.memberCount += 1;
        const already = state.members.some(
          (m) => m.communityId === id && m.handle === "@you",
        );
        if (!already) {
          state.members.push({
            id: makeId(ids, "m"),
            communityId: id,
            name: "You",
            handle: "@you",
            role: "member",
            joinedAt: nowIso(),
            avatarSeed: "you",
          });
        }
        await setState(state);
      }
      return clone(community);
    },

    async leaveCommunity(id: string) {
      await delay(latencyMs);
      const state = await getState();
      const community = ensureCommunity(state, id);
      if (community.joined) {
        community.joined = false;
        community.memberCount = Math.max(0, community.memberCount - 1);
        state.members = state.members.filter(
          (m) => !(m.communityId === id && m.handle === "@you"),
        );
        await setState(state);
      }
      return clone(community);
    },

    async listDiscussions(communityId: string) {
      await delay(latencyMs);
      const state = await getState();
      return clone(
        state.discussions
          .filter((d) => d.communityId === communityId)
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      );
    },

    async createDiscussion(communityId: string, input: CreateDiscussionInput) {
      await delay(Math.max(latencyMs, 160));
      const parsed = createDiscussionSchema.parse(input);
      const state = await getState();
      ensureCommunity(state, communityId);
      const createdAt = nowIso();
      const discussion: CommunityDiscussionDTO = {
        id: makeId(ids, "d"),
        communityId,
        title: parsed.title,
        body: parsed.body,
        author: "You",
        handle: "@you",
        time: "just now",
        createdAt,
        likes: 0,
        liked: false,
        saved: false,
        replies: [],
      };
      state.discussions.unshift(discussion);
      await setState(state);
      return clone(discussion);
    },

    async toggleDiscussionLike(discussionId: string) {
      await delay(Math.min(latencyMs, 120));
      const state = await getState();
      const discussion = ensureDiscussion(state, discussionId);
      discussion.liked = !discussion.liked;
      discussion.likes = Math.max(
        0,
        discussion.likes + (discussion.liked ? 1 : -1),
      );
      await setState(state);
      return clone(discussion);
    },

    async toggleDiscussionSave(discussionId: string) {
      await delay(Math.min(latencyMs, 120));
      const state = await getState();
      const discussion = ensureDiscussion(state, discussionId);
      discussion.saved = !discussion.saved;
      await setState(state);
      return clone(discussion);
    },

    async addReply(discussionId: string, input: ReplyInput) {
      await delay(Math.max(latencyMs, 120));
      const parsed = replySchema.parse(input);
      const state = await getState();
      const discussion = ensureDiscussion(state, discussionId);
      discussion.replies.push({
        id: makeId(ids, "r"),
        author: "You",
        body: parsed.body,
        time: "just now",
      });
      await setState(state);
      return clone(discussion);
    },

    async listEvents(communityId: string) {
      await delay(latencyMs);
      const state = await getState();
      return clone(
        state.events
          .filter((e) => e.communityId === communityId)
          .sort((a, b) => (a.date < b.date ? -1 : 1)),
      );
    },

    async toggleEventGoing(eventId: string) {
      await delay(Math.min(latencyMs, 120));
      const state = await getState();
      const event = ensureEvent(state, eventId);
      event.going = !event.going;
      event.goingCount = Math.max(0, event.goingCount + (event.going ? 1 : -1));
      await setState(state);
      return clone(event);
    },

    // Preview source (read-only)
    async listPreviewCommunities() {
      const state = await getState();
      return clone(state.communities);
    },
    async listPreviewDiscussions() {
      const state = await getState();
      return clone(state.discussions);
    },
    async listPreviewEvents() {
      const state = await getState();
      return clone(state.events);
    },
  };
}

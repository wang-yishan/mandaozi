import type {
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
} from "@mandaozi/shared";
import type { PreviewFeedItem, PreviewTopicFilter } from "../types";

export type PreviewFeedSource = {
  communities: CommunityDTO[];
  discussions: CommunityDiscussionDTO[];
  events: CommunityEventDTO[];
};

/**
 * Builds a deterministic, read-only "for you" preview feed from seed data.
 * Pure function: no clock, no randomness, no mutation.
 */
export function buildPreviewFeed(source: PreviewFeedSource): PreviewFeedItem[] {
  const communityById = new Map(source.communities.map((c) => [c.id, c]));
  const items: PreviewFeedItem[] = [];

  for (const d of source.discussions) {
    const c = communityById.get(d.communityId);
    if (!c) continue;
    items.push({
      kind: "discussion",
      id: d.id,
      communityId: c.id,
      communityName: c.name,
      communityTag: c.tag,
      communityColor: c.color,
      title: d.title,
      body: d.body,
      author: d.author,
      handle: d.handle,
      time: d.time,
      likes: d.likes,
      liked: d.liked,
      saved: d.saved,
      replies: d.replies.length,
      focus: c.focus,
    });
  }

  // Spotlight: top communities by members (stable, read-only)
  const spotlights = [...source.communities]
    .sort((a, b) => b.memberCount - a.memberCount)
    .slice(0, 2);
  for (const c of spotlights) {
    items.push({
      kind: "spotlight",
      id: `spotlight-${c.id}`,
      communityId: c.id,
      name: c.name,
      tag: c.tag,
      description: c.description,
      color: c.color,
      memberCount: c.memberCount,
      joined: c.joined,
      focus: c.focus,
    });
  }

  for (const e of source.events) {
    const c = communityById.get(e.communityId);
    if (!c) continue;
    items.push({
      kind: "event",
      id: e.id,
      communityId: c.id,
      communityName: c.name,
      communityColor: c.color,
      title: e.title,
      date: e.date,
      description: e.description,
      going: e.going,
      goingCount: e.goingCount,
      focus: c.focus,
    });
  }

  // Deterministic mix: discussions first (recency by seed order), then spotlight, then events.
  const rank = (k: PreviewFeedItem["kind"]) =>
    k === "discussion" ? 0 : k === "spotlight" ? 1 : 2;
  return items.sort((a, b) => rank(a.kind) - rank(b.kind));
}

export function filterPreviewFeed(
  items: PreviewFeedItem[],
  topic: PreviewTopicFilter,
): PreviewFeedItem[] {
  if (topic === "all") return items;
  return items.filter((item) => item.focus.includes(topic));
}

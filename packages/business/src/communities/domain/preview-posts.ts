import type { CommunityDiscussionDTO, CommunityDTO } from "@mandaozi/shared";
import type { PreviewPostItem } from "../types";

export type PreviewPostsSource = {
  communities: CommunityDTO[];
  discussions: CommunityDiscussionDTO[];
};

const DAY_MS = 86_400_000;

function utcDay(iso: string): string {
  // ISO timestamps sort/compare lexicographically for the date prefix; slice is deterministic.
  return iso.slice(0, 10);
}

function ageInDays(createdAtIso: string, now: Date): number {
  const created = Date.parse(createdAtIso);
  if (Number.isNaN(created)) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.floor((now.getTime() - created) / DAY_MS));
}

/**
 * Joins discussions with their community. Pure: no mutation, no clock, no randomness.
 * Orphan discussions (missing community) are skipped.
 */
export function buildPreviewPosts(
  source: PreviewPostsSource,
): PreviewPostItem[] {
  const communityById = new Map(source.communities.map((c) => [c.id, c]));
  const items: PreviewPostItem[] = [];

  for (const d of source.discussions) {
    const c = communityById.get(d.communityId);
    if (!c) continue;
    items.push({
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
      createdAt: d.createdAt,
      likes: d.likes,
      liked: d.liked,
      saved: d.saved,
      replies: d.replies.length,
    });
  }

  return items;
}

export type RankPreviewPostsOptions = {
  /** Injectable for determinism and tests. Defaults to current time. */
  now?: Date;
};

/**
 * Ranks posts: today's (UTC) first, then likes dominate (age-decayed for older posts).
 * Stable tie-break: createdAt desc, then id asc.
 */
export function rankPreviewPosts(
  posts: readonly PreviewPostItem[],
  options: RankPreviewPostsOptions = {},
): PreviewPostItem[] {
  const now = options.now ?? new Date();
  const today = utcDay(now.toISOString());

  return [...posts].sort((a, b) => {
    const aToday = utcDay(a.createdAt) === today ? 1 : 0;
    const bToday = utcDay(b.createdAt) === today ? 1 : 0;
    if (aToday !== bToday) return bToday - aToday;

    // Likes dominate. Older (non-today) posts decay by age so a recent popular post
    // beats a very old high-like post; today's posts share age ~0 so this is likes desc.
    const aScore = a.likes / (1 + ageInDays(a.createdAt, now));
    const bScore = b.likes / (1 + ageInDays(b.createdAt, now));
    if (aScore !== bScore) return bScore - aScore;

    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Filters posts by post text only (title + body). Never matches community/author fields.
 * Multi-term query: every term must appear in the post text.
 */
export function searchPreviewPosts(
  posts: readonly PreviewPostItem[],
  query: string,
): PreviewPostItem[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...posts];

  return posts.filter((post) => {
    const haystack = `${post.title}\n${post.body}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

import { buildPreviewFeed, filterPreviewFeed } from "../domain/preview-feed";
import type { CommunityPreviewSource } from "../ports";
import type { PreviewTopicFilter } from "../types";

export type PreviewDeps = {
  source: CommunityPreviewSource;
};

/**
 * Read-only use case: builds the public "For you" preview feed.
 * No writer ports are accepted — this use case cannot mutate state.
 */
export async function getPreviewFeed(
  deps: PreviewDeps,
  filter: { topic?: PreviewTopicFilter } = {},
) {
  const [communities, discussions, events] = await Promise.all([
    deps.source.listPreviewCommunities(),
    deps.source.listPreviewDiscussions(),
    deps.source.listPreviewEvents(),
  ]);

  const feed = buildPreviewFeed({ communities, discussions, events });
  return filterPreviewFeed(feed, filter.topic ?? "all");
}

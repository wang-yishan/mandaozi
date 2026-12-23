import type { CommunityListFilter } from "@mandaozi/shared";
import { filterCommunities, sortCommunities } from "../domain/community-rules";
import {
  buildPreviewPosts,
  rankPreviewPosts,
  searchPreviewPosts,
} from "../domain/preview-posts";
import type { CommunityPreviewSource } from "../ports";

export type PreviewDeps = {
  source: CommunityPreviewSource;
};

/**
 * Read-only: list communities for the preview Groups tab.
 * Reuses the same filter/sort rules as the community directory.
 */
export async function listPreviewGroups(
  deps: PreviewDeps,
  filter: CommunityListFilter = {},
) {
  const { communities } = await deps.source.getPreviewSnapshot();
  return sortCommunities(filterCommunities(communities, filter));
}

/**
 * Read-only: list ranked discussion posts for the preview Posts tab.
 * Search matches post text only (title + body). No writer ports.
 */
export async function listPreviewPosts(
  deps: PreviewDeps,
  options: { query?: string; now?: Date } = {},
) {
  const snapshot = await deps.source.getPreviewSnapshot();
  const posts = rankPreviewPosts(buildPreviewPosts(snapshot), {
    now: options.now,
  });
  return searchPreviewPosts(posts, options.query ?? "");
}

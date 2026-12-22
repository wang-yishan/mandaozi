import type { CommunityListFilter } from "@mandaozi/shared";

export const communityKeys = {
  all: ["community"] as const,
  lists: () => [...communityKeys.all, "list"] as const,
  list: (filter: CommunityListFilter) =>
    [...communityKeys.lists(), filter] as const,
  details: () => [...communityKeys.all, "detail"] as const,
  detail: (id: string) => [...communityKeys.details(), id] as const,
  members: (id: string) => [...communityKeys.detail(id), "members"] as const,
  discussions: (id: string) =>
    [...communityKeys.detail(id), "discussions"] as const,
  events: (id: string) => [...communityKeys.detail(id), "events"] as const,
  previewFeeds: () => [...communityKeys.all, "preview-feed"] as const,
  previewFeed: (topic: string) =>
    [...communityKeys.previewFeeds(), topic] as const,
};

export const communityKeys = {
  all: ["community"] as const,
  lists: () => [...communityKeys.all, "list"] as const,
  list: () => [...communityKeys.lists(), "all"] as const,
  details: () => [...communityKeys.all, "detail"] as const,
  detail: (id: string) => [...communityKeys.details(), id] as const,
  members: (id: string) => [...communityKeys.detail(id), "members"] as const,
  discussions: (id: string) =>
    [...communityKeys.detail(id), "discussions"] as const,
  events: (id: string) => [...communityKeys.detail(id), "events"] as const,
  preview: () => [...communityKeys.all, "preview"] as const,
  previewGroups: () => [...communityKeys.preview(), "groups"] as const,
  previewPosts: () => [...communityKeys.preview(), "posts"] as const,
};

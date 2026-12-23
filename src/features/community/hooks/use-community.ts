"use client";

import type {
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
  CreateCommunityInput,
  CreateDiscussionInput,
  ReplyInput,
} from "@mandaozi/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { communityUseCases } from "../adapters/composition";
import { communityKeys } from "../lib/query-keys";

export function useCommunities() {
  return useQuery({
    queryKey: communityKeys.list(),
    queryFn: () => communityUseCases.listCommunities(),
    staleTime: 60_000,
  });
}

export function usePreviewGroups() {
  return useQuery({
    queryKey: communityKeys.previewGroups(),
    queryFn: () => communityUseCases.listPreviewGroups(),
    staleTime: 60_000,
  });
}

export function usePreviewPosts() {
  return useQuery({
    queryKey: communityKeys.previewPosts(),
    queryFn: () => communityUseCases.listPreviewPosts(),
    staleTime: 60_000,
  });
}

export function useCommunity(id: string) {
  return useQuery({
    queryKey: communityKeys.detail(id),
    queryFn: () => communityUseCases.getCommunity(id),
    enabled: Boolean(id),
  });
}

export function useCommunityMembers(communityId: string) {
  return useQuery({
    queryKey: communityKeys.members(communityId),
    queryFn: () => communityUseCases.listMembers(communityId),
    enabled: Boolean(communityId),
  });
}

export function useCommunityDiscussions(communityId: string) {
  return useQuery({
    queryKey: communityKeys.discussions(communityId),
    queryFn: () => communityUseCases.listDiscussions(communityId),
    enabled: Boolean(communityId),
  });
}

export function useCommunityEvents(communityId: string) {
  return useQuery({
    queryKey: communityKeys.events(communityId),
    queryFn: () => communityUseCases.listEvents(communityId),
    enabled: Boolean(communityId),
  });
}

export function useCreateCommunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCommunityInput) =>
      communityUseCases.createCommunity(input),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: communityKeys.lists() });
      qc.setQueryData(communityKeys.detail(created.id), created);
    },
  });
}

export function useJoinCommunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (communityId: string) =>
      communityUseCases.joinCommunity(communityId),
    onMutate: async (communityId) => {
      await qc.cancelQueries({ queryKey: communityKeys.detail(communityId) });
      const prev = qc.getQueryData<CommunityDTO | null>(
        communityKeys.detail(communityId),
      );
      if (prev) {
        qc.setQueryData<CommunityDTO>(communityKeys.detail(communityId), {
          ...prev,
          joined: true,
          memberCount: prev.memberCount + (prev.joined ? 0 : 1),
        });
      }
      const lists = qc.getQueriesData<CommunityDTO[]>({
        queryKey: communityKeys.lists(),
      });
      for (const [key, data] of lists) {
        if (data) {
          qc.setQueryData<CommunityDTO[]>(
            key,
            data.map((c) =>
              c.id === communityId && !c.joined
                ? { ...c, joined: true, memberCount: c.memberCount + 1 }
                : c,
            ),
          );
        }
      }
      return { prev, lists, communityId };
    },
    onError: (_err, communityId, ctx) => {
      if (ctx?.prev !== undefined)
        qc.setQueryData(communityKeys.detail(communityId), ctx.prev);
      if (ctx?.lists)
        for (const [key, data] of ctx.lists) qc.setQueryData(key, data);
    },
    onSettled: (_d, _e, communityId) => {
      qc.invalidateQueries({ queryKey: communityKeys.detail(communityId) });
      qc.invalidateQueries({ queryKey: communityKeys.lists() });
      qc.invalidateQueries({ queryKey: communityKeys.members(communityId) });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useLeaveCommunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (communityId: string) =>
      communityUseCases.leaveCommunity(communityId),
    onMutate: async (communityId) => {
      await qc.cancelQueries({ queryKey: communityKeys.detail(communityId) });
      const prev = qc.getQueryData<CommunityDTO | null>(
        communityKeys.detail(communityId),
      );
      if (prev?.joined) {
        qc.setQueryData<CommunityDTO>(communityKeys.detail(communityId), {
          ...prev,
          joined: false,
          memberCount: Math.max(0, prev.memberCount - 1),
        });
      }
      const lists = qc.getQueriesData<CommunityDTO[]>({
        queryKey: communityKeys.lists(),
      });
      for (const [key, data] of lists) {
        if (data) {
          qc.setQueryData<CommunityDTO[]>(
            key,
            data.map((c) =>
              c.id === communityId && c.joined
                ? {
                    ...c,
                    joined: false,
                    memberCount: Math.max(0, c.memberCount - 1),
                  }
                : c,
            ),
          );
        }
      }
      return { prev, lists, communityId };
    },
    onError: (_err, communityId, ctx) => {
      if (ctx?.prev !== undefined)
        qc.setQueryData(communityKeys.detail(communityId), ctx.prev);
      if (ctx?.lists)
        for (const [key, data] of ctx.lists) qc.setQueryData(key, data);
    },
    onSettled: (_d, _e, communityId) => {
      qc.invalidateQueries({ queryKey: communityKeys.detail(communityId) });
      qc.invalidateQueries({ queryKey: communityKeys.lists() });
      qc.invalidateQueries({ queryKey: communityKeys.members(communityId) });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useCreateDiscussion(communityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDiscussionInput) =>
      communityUseCases.createDiscussion(communityId, input),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: communityKeys.discussions(communityId),
      });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useToggleDiscussionLike(communityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (discussionId: string) =>
      communityUseCases.toggleDiscussionLike(discussionId),
    onMutate: async (discussionId) => {
      const key = communityKeys.discussions(communityId);
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<CommunityDiscussionDTO[]>(key);
      if (prev) {
        qc.setQueryData<CommunityDiscussionDTO[]>(
          key,
          prev.map((d) =>
            d.id === discussionId
              ? {
                  ...d,
                  liked: !d.liked,
                  likes: Math.max(0, d.likes + (d.liked ? -1 : 1)),
                }
              : d,
          ),
        );
      }
      return { prev };
    },
    onError: (_err, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(communityKeys.discussions(communityId), ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey: communityKeys.discussions(communityId),
      });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useToggleDiscussionSave(communityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (discussionId: string) =>
      communityUseCases.toggleDiscussionSave(discussionId),
    onMutate: async (discussionId) => {
      const key = communityKeys.discussions(communityId);
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<CommunityDiscussionDTO[]>(key);
      if (prev) {
        qc.setQueryData<CommunityDiscussionDTO[]>(
          key,
          prev.map((d) =>
            d.id === discussionId ? { ...d, saved: !d.saved } : d,
          ),
        );
      }
      return { prev };
    },
    onError: (_err, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(communityKeys.discussions(communityId), ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey: communityKeys.discussions(communityId),
      });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useAddReply(communityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      discussionId,
      input,
    }: {
      discussionId: string;
      input: ReplyInput;
    }) => communityUseCases.addReply(discussionId, input),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: communityKeys.discussions(communityId),
      });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

export function useToggleEventGoing(communityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) =>
      communityUseCases.toggleEventGoing(eventId),
    onMutate: async (eventId) => {
      const key = communityKeys.events(communityId);
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<CommunityEventDTO[]>(key);
      if (prev) {
        qc.setQueryData<CommunityEventDTO[]>(
          key,
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  going: !e.going,
                  goingCount: Math.max(0, e.goingCount + (e.going ? -1 : 1)),
                }
              : e,
          ),
        );
      }
      return { prev };
    },
    onError: (_err, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(communityKeys.events(communityId), ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: communityKeys.events(communityId) });
      qc.invalidateQueries({ queryKey: communityKeys.preview() });
    },
  });
}

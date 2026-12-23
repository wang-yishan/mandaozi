import {
  addReply,
  createCommunity,
  createDiscussion,
  getCommunity,
  joinCommunity,
  leaveCommunity,
  listCommunities,
  listCommunityMembers,
  listDiscussions,
  listEvents,
  listPreviewGroups,
  listPreviewPosts,
  toggleDiscussionLike,
  toggleDiscussionSave,
  toggleEventGoing,
} from "@mandaozi/business/communities";
import type {
  CommunityListFilter,
  CreateCommunityInput,
  CreateDiscussionInput,
  ReplyInput,
} from "@mandaozi/shared";
import { createLocalCommunityRepository } from "./local/community-repository";

const repository = createLocalCommunityRepository();

export const communityUseCases = {
  listCommunities: (filter: CommunityListFilter = {}) =>
    listCommunities({ reader: repository }, filter),
  getCommunity: (id: string) => getCommunity({ reader: repository }, id),
  listMembers: (communityId: string) =>
    listCommunityMembers({ reader: repository }, communityId),
  createCommunity: (input: CreateCommunityInput) =>
    createCommunity({ reader: repository, writer: repository }, input),
  joinCommunity: (id: string) => joinCommunity({ writer: repository }, id),
  leaveCommunity: (id: string) => leaveCommunity({ writer: repository }, id),
  listDiscussions: (communityId: string) =>
    listDiscussions({ reader: repository }, communityId),
  createDiscussion: (communityId: string, input: CreateDiscussionInput) =>
    createDiscussion(
      { reader: repository, writer: repository },
      { communityId, input },
    ),
  toggleDiscussionLike: (discussionId: string) =>
    toggleDiscussionLike({ writer: repository }, discussionId),
  toggleDiscussionSave: (discussionId: string) =>
    toggleDiscussionSave({ writer: repository }, discussionId),
  addReply: (discussionId: string, input: ReplyInput) =>
    addReply({ writer: repository }, { discussionId, input }),
  listEvents: (communityId: string) =>
    listEvents({ reader: repository }, communityId),
  toggleEventGoing: (eventId: string) =>
    toggleEventGoing({ writer: repository }, eventId),
  listPreviewGroups: (filter: CommunityListFilter = {}) =>
    listPreviewGroups({ source: repository }, filter),
  listPreviewPosts: (query = "") =>
    listPreviewPosts({ source: repository }, { query }),
};

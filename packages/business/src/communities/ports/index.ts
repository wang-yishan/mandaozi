import type {
  CommunityDiscussionDTO,
  CommunityDTO,
  CommunityEventDTO,
  CommunityListFilter,
  CommunityMemberDTO,
  CreateCommunityInput,
  CreateDiscussionInput,
  ReplyInput,
} from "@mandaozi/shared";
import type { CommunityId, CommunityMembership } from "../types";

export interface CommunityMembershipReader {
  getMembership(
    communityId: CommunityId,
    userId: string,
  ): Promise<CommunityMembership | null>;
}

export interface CommunityReader {
  listCommunities(filter?: CommunityListFilter): Promise<CommunityDTO[]>;
  getCommunity(id: string): Promise<CommunityDTO | null>;
  listMembers(communityId: string): Promise<CommunityMemberDTO[]>;
}

export interface CommunityWriter {
  createCommunity(input: CreateCommunityInput): Promise<CommunityDTO>;
  joinCommunity(id: string): Promise<CommunityDTO>;
  leaveCommunity(id: string): Promise<CommunityDTO>;
}

export interface DiscussionReader {
  listDiscussions(communityId: string): Promise<CommunityDiscussionDTO[]>;
}

export interface DiscussionWriter {
  createDiscussion(
    communityId: string,
    input: CreateDiscussionInput,
  ): Promise<CommunityDiscussionDTO>;
  toggleDiscussionLike(discussionId: string): Promise<CommunityDiscussionDTO>;
  toggleDiscussionSave(discussionId: string): Promise<CommunityDiscussionDTO>;
  addReply(
    discussionId: string,
    input: ReplyInput,
  ): Promise<CommunityDiscussionDTO>;
}

export interface EventReader {
  listEvents(communityId: string): Promise<CommunityEventDTO[]>;
}

export interface EventWriter {
  toggleEventGoing(eventId: string): Promise<CommunityEventDTO>;
}

export interface CommunityRepository
  extends CommunityReader,
    CommunityWriter,
    DiscussionReader,
    DiscussionWriter,
    EventReader,
    EventWriter {}

/** Read-only source for the public preview feed (no writes). */
export interface CommunityPreviewSource {
  listPreviewCommunities(): Promise<CommunityDTO[]>;
  listPreviewDiscussions(): Promise<CommunityDiscussionDTO[]>;
  listPreviewEvents(): Promise<CommunityEventDTO[]>;
}

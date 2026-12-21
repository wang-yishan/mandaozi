// Compatibility aliases (web-only; prefer DTO names from @mandaozi/shared)
export type {
  CommunityContactDTO,
  CommunityContactDTO as CommunityContact,
  CommunityDiscussionDTO,
  CommunityDiscussionDTO as CommunityDiscussion,
  CommunityDTO,
  CommunityDTO as Community,
  CommunityEventDTO,
  CommunityEventDTO as CommunityEvent,
  CommunityFocus,
  CommunityFounderDTO,
  CommunityFounderDTO as CommunityFounder,
  CommunityListFilter,
  CommunityMemberDTO,
  CommunityMemberDTO as CommunityMember,
  CreateCommunityInput,
  CreateCommunityValues,
  CreateDiscussionInput,
  DiscussionReplyDTO,
  DiscussionReplyDTO as DiscussionReply,
  ReplyInput,
} from "@mandaozi/shared";
export {
  communityFocusValues,
  createCommunitySchema,
  createDiscussionSchema,
  replySchema,
} from "@mandaozi/shared";

export type CommunityTab = "About" | "Members" | "Discussions" | "Events";

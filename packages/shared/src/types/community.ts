export type CommunityFocus =
  | "speaking"
  | "hsk"
  | "culture"
  | "writing"
  | "beginner"
  | "vocabulary";

export interface CommunityFounderDTO {
  name: string;
  role: string;
}

export interface CommunityContactDTO {
  email: string;
  phone: string;
}

export interface CommunityDTO {
  id: string;
  name: string;
  tag: string;
  description: string;
  about: string;
  focus: CommunityFocus[];
  color: string;
  memberCount: number;
  joined: boolean;
  rules: string[];
  founders: CommunityFounderDTO[];
  contact: CommunityContactDTO;
  createdAt: string;
}

export interface CommunityMemberDTO {
  id: string;
  communityId: string;
  name: string;
  handle: string;
  role: "founder" | "admin" | "member";
  joinedAt: string;
  avatarSeed: string;
}

export interface DiscussionReplyDTO {
  id: string;
  author: string;
  body: string;
  time: string;
}

export interface CommunityDiscussionDTO {
  id: string;
  communityId: string;
  title: string;
  body: string;
  author: string;
  handle: string;
  time: string;
  createdAt: string;
  likes: number;
  liked: boolean;
  replies: DiscussionReplyDTO[];
}

export interface CommunityEventDTO {
  id: string;
  communityId: string;
  title: string;
  date: string;
  description: string;
  going: boolean;
  goingCount: number;
}

export type CommunityListFilter = {
  search?: string;
  focus?: CommunityFocus | "all";
};

export type CommunityId = string;
export type MembershipRole = "owner" | "admin" | "member";

export type CommunityMembership = {
  communityId: CommunityId;
  userId: string;
  role: MembershipRole;
};

export type PreviewPostItem = {
  id: string;
  communityId: string;
  communityName: string;
  communityTag: string;
  communityColor: string;
  title: string;
  body: string;
  author: string;
  handle: string;
  time: string;
  createdAt: string;
  likes: number;
  liked: boolean;
  saved: boolean;
  replies: number;
};

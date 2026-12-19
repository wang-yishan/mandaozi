export type CommunityId = string;
export type MembershipRole = "owner" | "admin" | "member";

export type CommunityMembership = {
  communityId: CommunityId;
  userId: string;
  role: MembershipRole;
};

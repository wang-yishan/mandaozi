import type { CommunityId, CommunityMembership } from "../types";

export interface CommunityMembershipReader {
  getMembership(
    communityId: CommunityId,
    userId: string,
  ): Promise<CommunityMembership | null>;
}

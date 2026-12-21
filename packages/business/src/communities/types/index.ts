export type CommunityId = string;
export type MembershipRole = "owner" | "admin" | "member";

export type CommunityMembership = {
  communityId: CommunityId;
  userId: string;
  role: MembershipRole;
};

export type PreviewFeedItem =
  | {
      kind: "discussion";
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
      likes: number;
      replies: number;
      focus: string[];
    }
  | {
      kind: "spotlight";
      id: string;
      communityId: string;
      name: string;
      tag: string;
      description: string;
      color: string;
      memberCount: number;
      focus: string[];
    }
  | {
      kind: "event";
      id: string;
      communityId: string;
      communityName: string;
      communityColor: string;
      title: string;
      date: string;
      description: string;
      goingCount: number;
      focus: string[];
    };

export type PreviewTopicFilter =
  | "all"
  | "speaking"
  | "hsk"
  | "culture"
  | "writing"
  | "beginner"
  | "vocabulary";

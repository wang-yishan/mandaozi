export type ForumThreadId = string;
export type ForumPostId = string;

export type ForumPost = {
  id: ForumPostId;
  threadId: ForumThreadId;
  authorId: string;
  body: string;
  createdAt: string;
};

import type { ForumPost, ForumThreadId } from "../types";

export interface ForumPostReader {
  listByThread(threadId: ForumThreadId): Promise<ForumPost[]>;
}

import type { ChatMessage, ChatMessageId, ChatRoomId } from "../types";

export interface ChatMessageReader {
  listRecent(roomId: ChatRoomId, limit: number): Promise<ChatMessage[]>;
}

export interface ChatMessageWriter {
  append(message: ChatMessage): Promise<void>;
  delete(messageId: ChatMessageId): Promise<void>;
}

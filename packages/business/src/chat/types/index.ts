export type ChatRoomId = string;
export type ChatMessageId = string;

export type ChatMessage = {
  id: ChatMessageId;
  roomId: ChatRoomId;
  senderId: string;
  body: string;
  createdAt: string;
};

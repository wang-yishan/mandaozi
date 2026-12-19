import type { ChatMessage } from "../types";

/** Domain guard: message body must not be empty after trimming. */
export function canSendChatMessage(body: string): boolean {
  return body.trim().length > 0;
}

export function normalizeChatMessage(message: ChatMessage): ChatMessage {
  return { ...message, body: message.body.trim() };
}

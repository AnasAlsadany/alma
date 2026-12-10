export const LIVE_CHAT_EVENTS = {
  messageSent: 'MessageSent',
  messagesRead: 'MessagesRead',
  conversationEnded: 'ConversationEnded',
  inboxUpdated: 'InboxUpdated',
} as const;

export function buildChatChannel(conversationId: number | string): string {
  return `chat.conversation.${conversationId}`;
}

export function buildInboxChannel(userId: number | string): string {
  return `chat.user.${userId}`;
}

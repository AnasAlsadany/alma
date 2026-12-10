import type {
  ChatMessage,
  Conversation,
  ConversationsListData,
  MessagesData,
  MessagesPageState,
} from '../models/live-chat-api.model';

export function extractConversations(
  data: ConversationsListData | undefined,
): Conversation[] {
  return data?.conversations?.data ?? [];
}

export function extractMessages(
  messages: MessagesData['messages'] | undefined,
): ChatMessage[] {
  if (!messages) {
    return [];
  }
  if (Array.isArray(messages)) {
    return messages;
  }
  return messages.data ?? [];
}

export function extractMessagesPagination(
  messages: MessagesData['messages'] | undefined,
  fallbackPerPage = 25,
): MessagesPageState | null {
  if (!messages) {
    return null;
  }

  if (Array.isArray(messages)) {
    const hasMore = messages.length >= fallbackPerPage;
    return {
      current_page: 1,
      last_page: hasMore ? 2 : 1,
      per_page: fallbackPerPage,
      total: hasMore ? fallbackPerPage + 1 : messages.length,
    };
  }

  const meta = messages.meta;
  const dataLength = messages.data?.length ?? 0;
  const per_page = Number(meta?.per_page ?? messages.per_page ?? fallbackPerPage) || fallbackPerPage;
  const current_page = Number(meta?.current_page ?? messages.current_page ?? 1) || 1;
  const explicitLastPage = meta?.last_page ?? messages.last_page;
  const explicitTotal = meta?.total ?? messages.total;

  if (explicitLastPage == null && explicitTotal == null) {
    const hasMore = dataLength >= per_page;
    return {
      current_page,
      last_page: hasMore ? current_page + 1 : current_page,
      per_page,
      total: hasMore ? current_page * per_page + 1 : (current_page - 1) * per_page + dataLength,
    };
  }

  const last_page = Number(explicitLastPage ?? 1) || 1;
  const total = Number(explicitTotal ?? dataLength) || dataLength;

  return {
    current_page,
    last_page,
    per_page,
    total,
  };
}

export function extractLiveMessage(payload: unknown): ChatMessage | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const data = payload as Record<string, unknown>;
  if (data['message'] && typeof data['message'] === 'object') {
    return data['message'] as ChatMessage;
  }
  if ('id' in data && 'conversation_id' in data) {
    return data as unknown as ChatMessage;
  }
  return null;
}

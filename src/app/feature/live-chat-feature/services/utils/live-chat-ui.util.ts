import type { PendingFileAttachment } from 'src/app/shared/utils/file.util';
import type {
  ChatMessage,
  ChatTab,
  Conversation,
  DirectoryEntry,
  SendMessagePayload,
} from '../models/live-chat-api.model';

export function isMessageFromUser(
  message: ChatMessage,
  userId: number | null,
): boolean {
  return userId != null && message.sender_id === userId;
}

export function isSelectedDirectoryEntry(
  entry: DirectoryEntry,
  conversation: Conversation | null,
): boolean {
  return conversation != null && entry.conversation_id === conversation.id;
}

/** Normalize directory people rows so unread badges always have a numeric count. */
export function normalizeDirectoryEntry(
  entry: DirectoryEntry | Record<string, unknown>,
): DirectoryEntry {
  const raw = entry as Record<string, unknown>;
  const unreadRaw = raw['unread_count'] ?? raw['unreadCount'] ?? 0;
  const unread = Number(unreadRaw);

  return {
    ...(entry as DirectoryEntry),
    unread_count: Number.isFinite(unread) && unread > 0 ? unread : 0,
  };
}

export function normalizeDirectoryEntries(
  entries: Array<DirectoryEntry | Record<string, unknown>> | null | undefined,
): DirectoryEntry[] {
  return (entries ?? []).map((entry) => normalizeDirectoryEntry(entry));
}

export function isSelectedConversationRow(
  row: Conversation,
  conversation: Conversation | null,
): boolean {
  return conversation?.id === row.id;
}

/** Up to 2 participant names for Trace / View All contact label. */
export function getConversationContactName(
  conversation: Conversation,
  currentUserId?: number | null,
): string {
  const names = (conversation.participants ?? [])
    .filter((participant) => {
      const name = participant.user?.name?.trim();
      if (!name) {
        return false;
      }
      if (currentUserId == null) {
        return true;
      }
      const participantUserId = participant.user?.id ?? participant.user_id;
      return participantUserId !== currentUserId;
    })
    .map((participant) => participant.user!.name.trim())
    .slice(0, 2);

  if (names.length) {
    return names.join(', ');
  }

  return conversation.title || '';
}

export function canShowComposer(
  tab: ChatTab | null,
  conversation: Conversation | null,
): boolean {
  return !!(tab && !tab.read_only && conversation?.can_send_messages);
}

export function canEndChat(conversation: Conversation | null): boolean {
  return !!(conversation?.can_send_messages && conversation.status === 'active');
}

export function buildMessageBody(
  text: string,
  files: PendingFileAttachment[],
): SendMessagePayload | FormData {
  if (files.length === 0) {
    return { body: text };
  }

  const formData = new FormData();
  if (text) {
    formData.append('body', text);
  }
  files.forEach((file) => formData.append('attachments[]', file.file));
  return formData;
}

let pendingMessageSeq = 0;

export function createPendingMessage(
  conversationId: number | string,
  body: SendMessagePayload | FormData,
  user: { id: number; name: string; avatar?: string | null },
): ChatMessage {
  pendingMessageSeq += 1;
  const text = extractSendMessageText(body);
  const files = extractSendMessageFiles(body);
  const numericConversationId =
    typeof conversationId === 'number' ? conversationId : Number(conversationId);

  return {
    id: -Date.now() - pendingMessageSeq,
    conversation_id: Number.isFinite(numericConversationId) ? numericConversationId : 0,
    sender_id: user.id,
    type: files.length > 0 ? 'attachment' : 'text',
    body: text || null,
    sender_name: user.name,
    sender: {
      id: user.id,
      name: user.name,
      avatar: user.avatar ?? null,
    },
    sent_at_label: '',
    pending: true,
    attachments: files.map((file) => ({
      url: '',
      original_name: file.name,
      mime: file.type,
      size: file.size,
      kind: 'document',
    })),
  };
}

function extractSendMessageText(body: SendMessagePayload | FormData): string {
  if (body instanceof FormData) {
    return String(body.get('body') ?? '').trim();
  }
  return (body.body ?? '').trim();
}

function extractSendMessageFiles(body: SendMessagePayload | FormData): File[] {
  if (!(body instanceof FormData)) {
    return [];
  }
  return body
    .getAll('attachments[]')
    .filter((item): item is File => item instanceof File);
}

export function hideBrokenImage(event: Event): void {
  const img = event.target as HTMLImageElement | null;
  if (img) {
    img.style.display = 'none';
  }
}

export function parseCorporateFilterValue(value: string): number | null {
  return value ? Number(value) : null;
}

export function revokePreviewUrls(
  files: Array<{ preview_url?: string }>,
): void {
  files.forEach((file) => {
    if (file.preview_url) {
      URL.revokeObjectURL(file.preview_url);
    }
  });
}

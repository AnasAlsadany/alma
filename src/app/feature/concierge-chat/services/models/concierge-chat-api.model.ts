export type MessageType = 'text' | 'attachment' | 'system' | 'call_event';

export interface MessageSender {
  id: number;
  name: string;
}

export interface Attachment {
  id: number;
  kind: string;
  original_name: string;
  mime: string;
  size: number;
  url: string;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  type: MessageType;
  body: string | null;
  meta: Record<string, unknown> | null;
  sent_at: string;
  created_at: string;
  sender: MessageSender | null;
  attachments: Attachment[];
  read_by: number[];
}

export interface MessagesPagination {
  data: ChatMessage[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface MessagesData {
  messages: MessagesPagination;
}

export interface MessagesParams {
  per_page?: number;
  page?: number;
}

export interface SendMessagePayload {
  body?: string;
}

export interface MarkReadPayload {
  message_ids?: number[];
}

export interface MarkReadData {
  marked_count: number;
}

export interface MessageSentPayload {
  message: ChatMessage;
  request?: unknown;
}

export interface PendingAttachment {
  id: string;
  file: File;
  preview_url?: string;
  type: 'image' | 'file';
  name: string;
}

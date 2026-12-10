export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface ChatDirectory {
  role: string;
  read_only: boolean;
  tabs: ChatTab[];
}

export interface ChatTab {
  key: string;
  label: string;
  type: 'people' | 'conversations';
  read_only: boolean;
  entries?: DirectoryEntry[];
  endpoint?: string;
  filters?: {
    corporates?: CorporateFilterOption[];
  };
}

export interface CorporateFilterOption {
  id: number;
  name: string;
}

export interface DirectoryEntry {
  user_id: number;
  name: string;
  email: string;
  avatar: string | null;
  flag: 'tmc' | 'corporate' | null;
  flag_label: string | null;
  pinned: boolean;
  conversation_id: number | null;
  unread_count: number;
  last_message_preview: string | null;
  last_message_at: string | null;
  last_message_at_label: string | null;
}

export type ConversationStatus = 'active' | 'ended';

export interface ConversationParticipantUser {
  id: number;
  name: string;
  email: string;
}

export interface ConversationParticipant {
  id: number;
  user_id: number;
  role_in_chat: string;
  joined_at: string | null;
  left_at: string | null;
  user: ConversationParticipantUser | null;
}

export interface Conversation {
  id: number;
  uuid?: string;
  type?: string;
  status: ConversationStatus;
  scope?: string | null;
  corporate_admin_id?: number | null;
  subject?: string | null;
  created_by?: number | null;
  title: string;
  avatar: string | null;
  can_send_messages: boolean;
  unread_count: number;
  last_message_preview: string | null;
  last_message_at: string | null;
  last_message_at_label: string | null;
  counterpart_flag?: 'tmc' | 'corporate' | null;
  counterpart_flag_label?: string | null;
  ended_at?: string | null;
  ended_by?: number | null;
  traveler_name?: string | null;
  corporate_name?: string | null;
  agent_name?: string | null;
  request_id?: string | number | null;
  concierge_request_id?: number | null;
  created_at?: string;
  updated_at?: string;
  participants?: ConversationParticipant[];
}

export interface EnterConversationRequest {
  conversationId: number | string;
  markRead: boolean;
  conversation?: Conversation;
}

export interface ConversationsPagination {
  data: Conversation[];
  links?: Record<string, string | null>;
  meta?: {
    current_page: number;
    from?: number | null;
    last_page: number;
    path?: string;
    per_page: number;
    to?: number | null;
    total: number;
  };
}

export interface ConversationsListData {
  view?: string;
  conversations: ConversationsPagination;
}

export type MessageType = 'text' | 'attachment' | 'system';

export interface MessageSender {
  id: number;
  name: string;
  avatar?: string | null;
}

export interface Attachment {
  id?: number;
  url: string;
  original_name: string;
  mime: string;
  size: number;
  kind: 'image' | 'video' | 'document' | string;
}

export interface MessageLink {
  url: string;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  type: MessageType;
  body: string | null;
  sender_name?: string | null;
  sender: MessageSender | null;
  sent_at?: string;
  sent_at_label: string;
  created_at?: string;
  attachments?: Attachment[];
  links?: MessageLink[];
  read_by?: number[];
  pending?: boolean;
}

export interface MessagesPagination {
  data: ChatMessage[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  links?: Record<string, string | null>;
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number | null;
    to?: number | null;
  };
}

export interface MessagesData {
  messages: MessagesPagination | ChatMessage[];
}

export interface MessagesParams {
  per_page?: number;
  page?: number;
}

export interface MessagesPageState {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface OpenConversationPayload {
  user_id: number;
}

export interface SendMessagePayload {
  body?: string;
}

export interface MarkReadPayload {
  message_ids?: number[];
}

export interface MarkReadData {
  marked_count?: number;
}

export interface EndConversationPayload {
  reason?: string;
}

export interface MessageSentEvent {
  message: ChatMessage;
}

export interface MessagesReadEvent {
  conversation_id: number;
  user_id: number;
  message_ids: number[];
}

export interface ConversationEndedEvent {
  conversation_id: number;
  ended_by?: number;
  reason?: string | null;
}

export interface InboxUpdatedEvent {
  conversation_id: number;
  last_message_preview?: string | null;
  last_message_at?: string | null;
  last_message_at_label?: string | null;
  unread_count?: number;
  status?: ConversationStatus;
  ended_at?: string | null;
}

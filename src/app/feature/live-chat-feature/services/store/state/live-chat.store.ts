import { computed, Injectable, signal } from '@angular/core';
import type {
  ChatMessage,
  ChatTab,
  Conversation,
  DirectoryEntry,
  MessagesPageState,
} from '../../models/live-chat-api.model';

@Injectable({
  providedIn: 'root',
})
export class LiveChatStore {
  private readonly _tabs = signal<ChatTab[]>([]);
  private readonly _activeTabKey = signal<string | null>(null);
  private readonly _entries = signal<DirectoryEntry[]>([]);
  private readonly _conversations = signal<Conversation[]>([]);
  private readonly _conversation = signal<Conversation | null>(null);
  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _messagesPage = signal<MessagesPageState | null>(null);
  private readonly _corporateId = signal<number | null>(null);
  private readonly _loadingDirectory = signal(false);
  private readonly _loadingList = signal(false);
  private readonly _loadingMessages = signal(false);
  private readonly _loadingOlderMessages = signal(false);
  private readonly _sending = signal(false);
  private readonly _role = signal<string | null>(null);
  private readonly _readOnly = signal(false);

  readonly tabs = this._tabs.asReadonly();
  readonly activeTabKey = this._activeTabKey.asReadonly();
  readonly entries = this._entries.asReadonly();
  readonly conversations = this._conversations.asReadonly();
  readonly conversation = this._conversation.asReadonly();
  readonly messages = this._messages.asReadonly();
  readonly messagesPage = this._messagesPage.asReadonly();
  readonly corporateId = this._corporateId.asReadonly();
  readonly loadingDirectory = this._loadingDirectory.asReadonly();
  readonly loadingList = this._loadingList.asReadonly();
  readonly loadingMessages = this._loadingMessages.asReadonly();
  readonly loadingOlderMessages = this._loadingOlderMessages.asReadonly();
  readonly sending = this._sending.asReadonly();
  readonly role = this._role.asReadonly();
  readonly readOnly = this._readOnly.asReadonly();

  readonly activeTab = computed(
    () => this._tabs().find((tab) => tab.key === this._activeTabKey()) ?? null,
  );

  readonly hasMoreMessages = computed(() => {
    const page = this._messagesPage();
    return !!page && page.current_page < page.last_page;
  });

  setDirectory(tabs: ChatTab[], role: string, readOnly: boolean): void {
    this._tabs.set(tabs);
    this._role.set(role);
    this._readOnly.set(readOnly);
  }

  setActiveTabKey(key: string | null): void {
    this._activeTabKey.set(key);
  }

  setEntries(entries: DirectoryEntry[]): void {
    this._entries.set(entries);
  }

  setConversations(conversations: Conversation[]): void {
    this._conversations.set(conversations);
  }

  setConversation(conversation: Conversation | null): void {
    this._conversation.set(conversation);
  }

  setMessages(messages: ChatMessage[]): void {
    this._messages.set(messages);
  }

  prependMessages(messages: ChatMessage[]): void {
    if (!messages.length) {
      return;
    }
    this._messages.update((current) => {
      const existingIds = new Set(current.map((item) => item.id));
      const uniqueOlder = messages.filter((item) => !existingIds.has(item.id));
      return [...uniqueOlder, ...current];
    });
  }

  appendMessage(message: ChatMessage): void {
    this._messages.update((current) => {
      if (current.some((item) => item.id === message.id)) {
        return current;
      }
      if (!message.pending) {
        const pendingIndex = current.findIndex(
          (item) => item.pending && item.sender_id === message.sender_id,
        );
        if (pendingIndex >= 0) {
          const next = [...current];
          next[pendingIndex] = { ...message, pending: false };
          return next;
        }
      }
      return [...current, message];
    });
  }

  replaceMessage(messageId: number, message: ChatMessage): void {
    this._messages.update((current) => {
      const pendingIndex = current.findIndex((item) => item.id === messageId);
      const alreadySaved = current.some((item) => item.id === message.id);
      if (pendingIndex < 0) {
        return alreadySaved ? current : [...current, { ...message, pending: false }];
      }

      const next = current.filter(
        (item) => item.id !== message.id || item.id === messageId,
      );
      const index = next.findIndex((item) => item.id === messageId);
      if (index >= 0) {
        next[index] = { ...message, pending: false };
      }
      return next;
    });
  }

  removeMessage(messageId: number): void {
    this._messages.update((current) =>
      current.filter((item) => item.id !== messageId),
    );
  }

  setMessagesPage(page: MessagesPageState | null): void {
    this._messagesPage.set(page);
  }

  setCorporateId(corporateId: number | null): void {
    this._corporateId.set(corporateId);
  }

  setLoadingDirectory(loading: boolean): void {
    this._loadingDirectory.set(loading);
  }

  setLoadingList(loading: boolean): void {
    this._loadingList.set(loading);
  }

  setLoadingMessages(loading: boolean): void {
    this._loadingMessages.set(loading);
  }

  setLoadingOlderMessages(loading: boolean): void {
    this._loadingOlderMessages.set(loading);
  }

  setSending(sending: boolean): void {
    this._sending.set(sending);
  }

  updateEntryConversation(
    userId: number,
    conversationId: number,
    preview?: string | null,
  ): void {
    const patch = (entry: DirectoryEntry): DirectoryEntry =>
      entry.user_id === userId
        ? {
            ...entry,
            conversation_id: conversationId,
            unread_count: 0,
            last_message_preview: preview ?? entry.last_message_preview,
          }
        : entry;

    this._entries.update((entries) => entries.map(patch));
    this.patchTabEntries(patch);
  }

  applyInboxUpdate(payload: {
    conversation_id: number;
    last_message_preview?: string | null;
    last_message_at?: string | null;
    last_message_at_label?: string | null;
    unread_count?: number;
    status?: Conversation['status'];
    ended_at?: string | null;
  }): void {
    const conversationId = Number(payload.conversation_id);
    if (!Number.isFinite(conversationId)) {
      return;
    }

    const patchEntry = (entry: DirectoryEntry): DirectoryEntry => {
      if (entry.conversation_id !== conversationId) {
        return entry;
      }

      const nextUnread =
        payload.unread_count !== undefined
          ? payload.unread_count
          : payload.last_message_preview !== undefined
            ? Math.max(0, (entry.unread_count ?? 0) + 1)
            : entry.unread_count;

      return {
        ...entry,
        last_message_preview:
          payload.last_message_preview !== undefined
            ? payload.last_message_preview
            : entry.last_message_preview,
        last_message_at:
          payload.last_message_at !== undefined
            ? payload.last_message_at
            : entry.last_message_at,
        last_message_at_label:
          payload.last_message_at_label !== undefined
            ? payload.last_message_at_label
            : entry.last_message_at_label,
        unread_count: nextUnread,
      };
    };

    this._entries.update((entries) => entries.map(patchEntry));
    this.patchTabEntries(patchEntry);

    this._conversations.update((rows) => {
      const index = rows.findIndex((row) => row.id === conversationId);
      if (index === -1) {
        return rows;
      }

      const current = rows[index];
      const updated: Conversation = {
        ...current,
        last_message_preview:
          payload.last_message_preview !== undefined
            ? payload.last_message_preview
            : current.last_message_preview,
        last_message_at:
          payload.last_message_at !== undefined
            ? payload.last_message_at
            : current.last_message_at,
        last_message_at_label:
          payload.last_message_at_label !== undefined
            ? payload.last_message_at_label
            : current.last_message_at_label,
        unread_count:
          payload.unread_count !== undefined
            ? payload.unread_count
            : current.unread_count,
        status: payload.status ?? current.status,
        ended_at:
          payload.ended_at !== undefined ? payload.ended_at : current.ended_at,
        can_send_messages:
          payload.status === 'ended' ? false : current.can_send_messages,
      };

      if (index === 0) {
        return [updated, ...rows.slice(1)];
      }
      return [updated, ...rows.slice(0, index), ...rows.slice(index + 1)];
    });

    const isOpenConversation = this._conversation()?.id === conversationId;
    if (!isOpenConversation) {
      return;
    }

    if (payload.status === 'ended') {
      this.setConversationEnded();
      return;
    }

    this._conversation.update((current) =>
      current
        ? {
            ...current,
            status: payload.status ?? current.status,
            ended_at:
              payload.ended_at !== undefined ? payload.ended_at : current.ended_at,
            unread_count:
              payload.unread_count !== undefined
                ? payload.unread_count
                : current.unread_count,
            last_message_preview:
              payload.last_message_preview !== undefined
                ? payload.last_message_preview
                : current.last_message_preview,
            last_message_at:
              payload.last_message_at !== undefined
                ? payload.last_message_at
                : current.last_message_at,
            last_message_at_label:
              payload.last_message_at_label !== undefined
                ? payload.last_message_at_label
                : current.last_message_at_label,
          }
        : null,
    );
  }

  markMessagesRead(messageIds: number[], userId: number): void {
    if (!messageIds.length) {
      return;
    }
    const ids = new Set(messageIds);
    this._messages.update((messages) =>
      messages.map((message) => {
        if (!ids.has(message.id)) {
          return message;
        }
        const readBy = new Set(message.read_by ?? []);
        readBy.add(userId);
        return {
          ...message,
          read_by: [...readBy],
        };
      }),
    );
  }

  /** Clear unread badge while the thread is open / just marked read. */
  clearConversationUnread(conversationId: number | string): void {
    const id = Number(conversationId);
    if (!Number.isFinite(id)) {
      return;
    }

    this.applyInboxUpdate({
      conversation_id: id,
      unread_count: 0,
    });
  }

  setConversationEnded(): void {
    this._conversation.update((current) =>
      current
        ? {
            ...current,
            status: 'ended',
            can_send_messages: false,
          }
        : null,
    );
  }

  clearThread(): void {
    this._conversation.set(null);
    this._messages.set([]);
    this._messagesPage.set(null);
    this._loadingOlderMessages.set(false);
  }

  clear(): void {
    this._tabs.set([]);
    this._activeTabKey.set(null);
    this._entries.set([]);
    this._conversations.set([]);
    this._conversation.set(null);
    this._messages.set([]);
    this._messagesPage.set(null);
    this._corporateId.set(null);
    this._loadingDirectory.set(false);
    this._loadingList.set(false);
    this._loadingMessages.set(false);
    this._loadingOlderMessages.set(false);
    this._sending.set(false);
    this._role.set(null);
    this._readOnly.set(false);
  }

  private patchTabEntries(
    patch: (entry: DirectoryEntry) => DirectoryEntry,
  ): void {
    this._tabs.update((tabs) =>
      tabs.map((tab) => {
        if (!tab.entries?.length) {
          return tab;
        }
        return {
          ...tab,
          entries: tab.entries.map(patch),
        };
      }),
    );
  }
}

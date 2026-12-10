import { Injectable, signal } from '@angular/core';
import type { ChatMessage, MessagesPagination } from '../../models/concierge-chat-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeChatStore {
  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _pagination = signal<Omit<MessagesPagination, 'data'> | null>(null);
  private readonly _conversationId = signal<number | string | null>(null);
  private readonly _loading = signal(false);
  private readonly _sending = signal(false);

  readonly messages = this._messages.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly conversationId = this._conversationId.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly sending = this._sending.asReadonly();

  setMessages(messages: ChatMessage[]): void {
    this._messages.set(messages);
  }

  appendMessage(message: ChatMessage): void {
    this._messages.update((current) => {
      if (current.some((item) => item.id === message.id)) {
        return current;
      }
      return [...current, message];
    });
  }

  setPagination(pagination: Omit<MessagesPagination, 'data'> | null): void {
    this._pagination.set(pagination);
  }

  setConversationId(conversationId: number | string | null): void {
    this._conversationId.set(conversationId);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setSending(sending: boolean): void {
    this._sending.set(sending);
  }

  clear(): void {
    this._messages.set([]);
    this._pagination.set(null);
    this._conversationId.set(null);
  }
}

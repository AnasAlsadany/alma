import { inject, Injectable, NgZone } from '@angular/core';
import { Subscription } from 'rxjs';
import { RealtimeService } from 'src/app/core/services/realtime.service';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { LiveChatService } from '../../api/live-chat.service';
import type {
  ChatMessage,
  ConversationEndedEvent,
  InboxUpdatedEvent,
  MessageSentEvent,
  MessagesReadEvent,
} from '../../models/live-chat-api.model';
import { extractLiveMessage } from '../../utils/live-chat-extract.util';
import {
  buildChatChannel,
  buildInboxChannel,
  LIVE_CHAT_EVENTS,
} from '../../utils/live-chat-realtime.util';
import { LiveChatStore } from '../state/live-chat.store';

@Injectable({
  providedIn: 'root',
})
export class LiveChatChannelsFacade {
  private readonly store = inject(LiveChatStore);
  private readonly api = inject(LiveChatService);
  private readonly realtime = inject(RealtimeService);
  private readonly authService = inject(AuthService);
  private readonly ngZone = inject(NgZone);

  private realtimeSubs: Subscription[] = [];
  private inboxSub: Subscription | null = null;
  private chatChannel: string | null = null;
  private inboxChannel: string | null = null;
  private markReadSub: Subscription | null = null;

  startRealtime(conversationId: number | string): void {
    const chatChannel = buildChatChannel(conversationId);
    if (this.chatChannel === chatChannel && this.realtimeSubs.length) {
      return;
    }

    this.stopRealtime();
    this.chatChannel = chatChannel;

    this.realtimeSubs.push(
      this.realtime
        .listen<MessageSentEvent | ChatMessage>(chatChannel, LIVE_CHAT_EVENTS.messageSent)
        .subscribe((payload) => {
          const message = extractLiveMessage(payload);
          if (!message) {
            return;
          }
          if (String(message.conversation_id) !== String(conversationId)) {
            return;
          }
          this.ngZone.run(() => {
            this.store.appendMessage(message);
            this.markOpenConversationRead(conversationId, message);
          });
        }),
    );

    this.realtimeSubs.push(
      this.realtime
        .listen<MessagesReadEvent>(chatChannel, LIVE_CHAT_EVENTS.messagesRead)
        .subscribe((payload) => {
          this.ngZone.run(() => {
            this.store.markMessagesRead(payload.message_ids ?? [], payload.user_id);
          });
        }),
    );

    this.realtimeSubs.push(
      this.realtime
        .listen<ConversationEndedEvent>(chatChannel, LIVE_CHAT_EVENTS.conversationEnded)
        .subscribe((payload) => {
          if (String(payload.conversation_id) !== String(conversationId)) {
            return;
          }
          this.ngZone.run(() => {
            this.store.setConversationEnded();
          });
        }),
    );
  }

  startInboxRealtime(): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (userId == null) {
      return;
    }

    const channel = buildInboxChannel(userId);
    if (this.inboxChannel === channel && this.inboxSub) {
      return;
    }

    this.stopInboxRealtime();
    this.inboxChannel = channel;
    this.inboxSub = this.realtime
      .listen<InboxUpdatedEvent>(channel, LIVE_CHAT_EVENTS.inboxUpdated)
      .subscribe((payload) => {
        const update = this.normalizeInboxPayload(payload);
        if (!update?.conversation_id) {
          return;
        }
        this.ngZone.run(() => {
          const openId = this.store.conversation()?.id;
          const isViewingThread =
            openId != null
            && String(openId) === String(update.conversation_id)
            && this.chatChannel === buildChatChannel(update.conversation_id);

          if (isViewingThread) {
            // Open chat: keep badge at 0; markRead is handled on MessageSent.
            this.store.applyInboxUpdate({ ...update, unread_count: 0 });
            return;
          }

          // Closed chat: keep / increase server unread_count.
          this.store.applyInboxUpdate(update);
        });
      });
  }

  stopRealtime(): void {
    this.realtimeSubs.forEach((sub) => sub.unsubscribe());
    this.realtimeSubs = [];
    this.markReadSub?.unsubscribe();
    this.markReadSub = null;
    if (this.chatChannel) {
      this.realtime.leave(this.chatChannel);
      this.chatChannel = null;
    }
  }

  /** Incoming message while this chat is open → markRead; clear badge after success. */
  private markOpenConversationRead(
    conversationId: number | string,
    message: ChatMessage,
  ): void {
    if (message.type === 'system' || message.pending) {
      return;
    }

    const currentUserId = this.authService.getCurrentUser()?.id;
    if (currentUserId != null && message.sender_id === currentUserId) {
      return;
    }

    if (
      this.chatChannel !== buildChatChannel(conversationId)
      || String(this.store.conversation()?.id) !== String(conversationId)
    ) {
      return;
    }

    this.markReadSub?.unsubscribe();
    this.markReadSub = this.api.markRead(conversationId, {
      message_ids: message.id != null ? [message.id] : undefined,
    }).subscribe({
      next: () => {
        this.store.clearConversationUnread(conversationId);
      },
      error: () => {
        // Keep unread until a successful markRead.
      },
    });
  }

  stopInboxRealtime(): void {
    this.inboxSub?.unsubscribe();
    this.inboxSub = null;
    if (this.inboxChannel) {
      this.realtime.leave(this.inboxChannel);
      this.inboxChannel = null;
    }
  }

  private normalizeInboxPayload(
    payload: InboxUpdatedEvent | { data?: InboxUpdatedEvent } | null,
  ): InboxUpdatedEvent | null {
    if (!payload || typeof payload !== 'object') {
      return null;
    }

    const source =
      'conversation_id' in payload && payload.conversation_id != null
        ? (payload as InboxUpdatedEvent)
        : (payload as { data?: InboxUpdatedEvent }).data;

    if (source?.conversation_id == null) {
      return null;
    }

    const raw = source as InboxUpdatedEvent & { unreadCount?: number };
    const unreadRaw = raw.unread_count ?? raw.unreadCount;
    const unread =
      unreadRaw === undefined || unreadRaw === null
        ? undefined
        : Number(unreadRaw);

    return {
      ...raw,
      conversation_id: Number(raw.conversation_id),
      unread_count:
        unread !== undefined && Number.isFinite(unread) ? unread : raw.unread_count,
    };
  }
}

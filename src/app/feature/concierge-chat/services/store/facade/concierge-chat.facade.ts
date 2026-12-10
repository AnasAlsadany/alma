import { inject, Injectable, NgZone, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, Observable, of, Subscription, tap } from 'rxjs';
import { RealtimeService } from 'src/app/core/services/realtime.service';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import type { ApiResponse } from '../../models/concierge-api.model';
import { ConciergeChatService } from '../../api/concierge-chat.service';
import type {
  ChatMessage,
  MarkReadPayload,
  MessagesParams,
  SendMessagePayload,
} from '../../models/concierge-chat-api.model';
import { ConciergeAlertSoundService } from '../../utils/concierge-alert-sound.service';
import { ConciergeChatStore } from '../state/concierge-chat.store';
import { extractApiErrorMessage } from 'src/app/feature/booking-trip/components/home-search/concierge-search-tab/services/utils/http-error.util';

/** Events forwarded onto chat / user channels (aligned with mobile `_forwardedEvents`). */
const CHAT_MESSAGE_EVENTS = [
  'MessageSent',
  'message.sent',
  'MessageCreated',
  'concierge.message.received',
] as const;

@Injectable({
  providedIn: 'root',
})
export class ConciergeChatFacade implements OnDestroy {
  private readonly api = inject(ConciergeChatService);
  private readonly store = inject(ConciergeChatStore);
  private readonly realtime = inject(RealtimeService);
  private readonly authService = inject(AuthService);
  private readonly ngZone = inject(NgZone);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly alertSound = inject(ConciergeAlertSoundService);

  private realtimeSubs: Subscription[] = [];
  private chatChannel: string | null = null;
  private userChannel: string | null = null;

  readonly messages = this.store.messages;
  readonly pagination = this.store.pagination;
  readonly conversationId = this.store.conversationId;
  readonly loading = this.store.loading;
  readonly sending = this.store.sending;

  loadMessages(conversationId: number | string, params?: MessagesParams): void {
    this.store.setConversationId(conversationId);
    this.store.setLoading(true);
    this.api
      .getMessages(conversationId, params ?? { per_page: 50 })
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          const page = response.data?.messages;
          const items = page?.data ?? [];
          this.store.setMessages([...items].reverse());
          if (page) {
            this.store.setPagination({
              current_page: page.current_page,
              last_page: page.last_page,
              per_page: page.per_page,
              total: page.total,
            });
          } else {
            this.store.setPagination(null);
          }
          this.startRealtime(conversationId);
        },
        error: (err) => {
          this.store.setMessages([]);
          this.store.setPagination(null);
          this.toastr.error(
            err?.error?.message || 'Failed to load messages',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  sendMessage(
    conversationId: number | string,
    body: SendMessagePayload | FormData,
  ): Observable<ApiResponse<ChatMessage> | null> {
    this.store.setSending(true);
    return this.api.sendMessage(conversationId, body).pipe(
      finalize(() => this.store.setSending(false)),
      tap((response) => {
        if (response.data) {
          this.store.appendMessage(response.data);
        }
      }),
      catchError((err) => {
        this.toastr.error(
          extractApiErrorMessage(err, 'Failed to send message'),
          this.translate.instant('ERROR') || 'Error',
          { enableHtml: true },
        );
        return of(null);
      }),
    );
  }

  markRead(conversationId: number | string, payload?: MarkReadPayload): void {
    this.api.markRead(conversationId, payload).subscribe({
      error: (err) => {
        this.toastr.error(
          err?.error?.message || 'Failed to mark messages as read',
          this.translate.instant('ERROR') || 'Error',
        );
      },
    });
  }

  startRealtime(conversationId: number | string): void {
    const chatChannel = `chat.conversation.${conversationId}`;
    const userId = this.authService.getCurrentUser()?.id;
    const userChannel = userId ? `concierge.user.${userId}` : null;

    if (
      this.chatChannel === chatChannel
      && this.userChannel === userChannel
      && this.realtimeSubs.length
    ) {
      return;
    }

    this.stopRealtime();
    this.chatChannel = chatChannel;
    this.userChannel = userChannel;

    const currentUserId = this.authService.getCurrentUser()?.id ?? null;

    const onLiveMessage = (payload: unknown) => {
      const message = this.extractLiveMessage(payload);
      if (!message) {
        return;
      }
      if (
        message.conversation_id
        && String(message.conversation_id) !== String(conversationId)
      ) {
        return;
      }
      // Pusher callbacks run outside NgZone — re-enter so the chat UI updates.
      this.ngZone.run(() => {
        const alreadyExists = this.store.messages().some((item) => item.id === message.id);
        this.store.appendMessage(message);
        if (
          !alreadyExists
          && currentUserId != null
          && message.sender_id !== currentUserId
        ) {
          this.alertSound.play();
        }
      });
    };

    for (const event of CHAT_MESSAGE_EVENTS) {
      this.realtimeSubs.push(
        this.realtime.listen(chatChannel, event).subscribe(onLiveMessage),
      );
    }

    // Call signaling — accept if payload carries a chat message; otherwise ignore.
    this.realtimeSubs.push(
      this.realtime.listen(chatChannel, 'CallSignal').subscribe(onLiveMessage),
    );

    // Confirmed live path: private-concierge.user.{id} → concierge.message.received
    if (userChannel) {
      this.realtimeSubs.push(
        this.realtime
          .listen(userChannel, 'concierge.message.received')
          .subscribe(onLiveMessage),
      );
    }
  }

  stopRealtime(): void {
    this.realtimeSubs.forEach((sub) => sub.unsubscribe());
    this.realtimeSubs = [];
    this.chatChannel = null;
    this.userChannel = null;
  }

  clear(): void {
    this.stopRealtime();
    this.store.clear();
  }

  ngOnDestroy(): void {
    this.clear();
  }

  private extractLiveMessage(payload: unknown): ChatMessage | null {
    if (!payload || typeof payload !== 'object') {
      return null;
    }
    const data = payload as Record<string, unknown>;
    if (data['message'] && typeof data['message'] === 'object') {
      return data['message'] as ChatMessage;
    }
    const nested = data['data'];
    if (nested && typeof nested === 'object' && 'message' in nested) {
      const nestedMessage = (nested as { message?: ChatMessage }).message;
      if (nestedMessage) {
        return nestedMessage;
      }
    }
    if ('id' in data && 'conversation_id' in data) {
      return data as unknown as ChatMessage;
    }
    return null;
  }
}

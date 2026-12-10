import { inject, Injectable, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  catchError,
  EMPTY,
  finalize,
  Observable,
  of,
  Subject,
  Subscription,
  switchMap,
  tap,
} from 'rxjs';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { LiveChatService } from '../../api/live-chat.service';
import type {
  ApiResponse,
  ChatMessage,
  Conversation,
  EndConversationPayload,
  EnterConversationRequest,
  MarkReadPayload,
  SendMessagePayload,
} from '../../models/live-chat-api.model';
import {
  extractMessages,
  extractMessagesPagination,
} from '../../utils/live-chat-extract.util';
import { toastLiveChatError } from '../../utils/live-chat-toast.util';
import { createPendingMessage } from '../../utils/live-chat-ui.util';
import { LiveChatStore } from '../state/live-chat.store';
import { LiveChatChannelsFacade } from './live-chat-channels.facade';

const MESSAGES_PER_PAGE = 25;

@Injectable({
  providedIn: 'root',
})
export class LiveChatThreadFacade implements OnDestroy {
  private readonly api = inject(LiveChatService);
  private readonly store = inject(LiveChatStore);
  private readonly channels = inject(LiveChatChannelsFacade);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);

  private enterConversationSub: Subscription | null = null;
  private loadOlderMessagesSub: Subscription | null = null;
  private readonly enterConversation$ = new Subject<EnterConversationRequest>();

  constructor() {
    this.enterConversationSub = this.enterConversation$
      .pipe(
        switchMap(({ conversationId, markRead, conversation }) => {
          this.cancelLoadOlderMessages();
          this.channels.stopRealtime();
          this.store.setLoadingMessages(true);
          this.store.setMessages([]);
          this.store.setMessagesPage(null);

          if (conversation) {
            this.store.setConversation(conversation);
          }

          return this.api.getConversation(conversationId).pipe(
            catchError((err) => {
              this.toastError(err, 'Failed to load conversation');
              return of(null);
            }),
            switchMap((detailResponse) => {
              if (detailResponse?.data) {
                this.store.setConversation(detailResponse.data);
              } else if (!conversation) {
                this.store.setLoadingMessages(false);
                return EMPTY;
              }

              return this.api
                .getMessages(conversationId, { per_page: MESSAGES_PER_PAGE, page: 1 })
                .pipe(
                  finalize(() => this.store.setLoadingMessages(false)),
                  tap({
                    next: (messagesResponse) => {
                      const payload = messagesResponse.data?.messages;
                      const messages = extractMessages(payload);
                      this.store.setMessages([...messages].reverse());
                      this.store.setMessagesPage(
                        extractMessagesPagination(payload, MESSAGES_PER_PAGE),
                      );
                      this.channels.startRealtime(conversationId);
                      if (markRead) {
                        this.markRead(conversationId);
                      }
                    },
                    error: (err) => {
                      this.store.setMessages([]);
                      this.store.setMessagesPage(null);
                      this.toastError(err, 'Failed to load messages');
                    },
                  }),
                );
            }),
          );
        }),
      )
      .subscribe();
  }

  loadOlderMessages(): void {
    const conversation = this.store.conversation();
    const page = this.store.messagesPage();
    if (
      !conversation
      || !page
      || !this.store.hasMoreMessages()
      || this.store.loadingOlderMessages()
      || this.store.loadingMessages()
    ) {
      return;
    }

    const nextPage = page.current_page + 1;
    this.store.setLoadingOlderMessages(true);
    this.loadOlderMessagesSub?.unsubscribe();
    this.loadOlderMessagesSub = this.api
      .getMessages(conversation.id, {
        per_page: page.per_page || MESSAGES_PER_PAGE,
        page: nextPage,
      })
      .pipe(finalize(() => this.store.setLoadingOlderMessages(false)))
      .subscribe({
        next: (messagesResponse) => {
          const payload = messagesResponse.data?.messages;
          const olderMessages = [...extractMessages(payload)].reverse();
          this.store.prependMessages(olderMessages);

          const extracted = extractMessagesPagination(
            payload,
            page.per_page || MESSAGES_PER_PAGE,
          );
          if (extracted) {
            this.store.setMessagesPage({
              ...extracted,
              current_page: extracted.current_page || nextPage,
            });
            return;
          }

          const hasMore = olderMessages.length >= (page.per_page || MESSAGES_PER_PAGE);
          this.store.setMessagesPage({
            ...page,
            current_page: nextPage,
            last_page: hasMore ? nextPage + 1 : nextPage,
          });
        },
        error: (err) => {
          this.toastError(err, 'Failed to load older messages');
        },
      });
  }

  enterConversation(
    conversationId: number | string,
    options?: { markRead?: boolean; conversation?: Conversation },
  ): void {
    if (String(this.store.conversation()?.id) === String(conversationId)) {
      return;
    }

    this.enterConversation$.next({
      conversationId,
      markRead: options?.markRead ?? true,
      conversation: options?.conversation,
    });
  }

  sendMessage(
    conversationId: number | string,
    body: SendMessagePayload | FormData,
  ): Observable<ApiResponse<ChatMessage> | null> {
    const user = this.authService.getCurrentUser();
    const pending = createPendingMessage(conversationId, body, {
      id: user?.id ?? 0,
      name: user?.name ?? '',
      avatar: user?.profile_image_url ?? null,
    });
    this.store.appendMessage(pending);

    return this.api.sendMessage(conversationId, body).pipe(
      tap((response) => {
        if (response.data) {
          this.store.replaceMessage(pending.id, response.data);
        } else {
          this.store.removeMessage(pending.id);
        }
      }),
      catchError((err) => {
        this.store.removeMessage(pending.id);
        this.toastError(err, 'Failed to send message');
        return of(null);
      }),
    );
  }

  markRead(conversationId: number | string, payload?: MarkReadPayload): void {
    this.api.markRead(conversationId, payload).subscribe({
      next: () => {
        // Clear list badge only after successful read (click / open chat).
        this.store.clearConversationUnread(conversationId);
      },
      error: (err) => {
        if (err?.status === 403) {
          return;
        }
        this.toastError(err, 'Failed to mark messages as read');
      },
    });
  }

  endChat(conversationId: number | string, payload?: EndConversationPayload): void {
    this.api.endConversation(conversationId, payload).subscribe({
      next: (response) => {
        if (response.data) {
          this.store.setConversation(response.data);
        } else {
          this.store.setConversationEnded();
        }
        this.toastr.success(
          response.message || this.translate.instant('CHAT_ENDED') || 'Chat ended',
          this.translate.instant('SUCCESS') || 'Success',
        );
      },
      error: (err) => {
        this.toastError(err, 'Failed to end chat');
      },
    });
  }

  cancelLoadOlderMessages(): void {
    this.loadOlderMessagesSub?.unsubscribe();
    this.loadOlderMessagesSub = null;
    this.store.setLoadingOlderMessages(false);
  }

  ngOnDestroy(): void {
    this.enterConversationSub?.unsubscribe();
    this.enterConversationSub = null;
    this.cancelLoadOlderMessages();
  }

  private toastError(err: unknown, fallback: string): void {
    toastLiveChatError(this.toastr, this.translate, err, fallback);
  }
}

import { inject, Injectable, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subscription } from 'rxjs';
import { RealtimeService } from 'src/app/core/services/realtime.service';
import type {
  ApiResponse,
  ChatMessage,
  ChatTab,
  Conversation,
  DirectoryEntry,
  EndConversationPayload,
  MarkReadPayload,
  SendMessagePayload,
} from '../../models/live-chat-api.model';
import { LiveChatStore } from '../state/live-chat.store';
import { LiveChatChannelsFacade } from './live-chat-channels.facade';
import { LiveChatDirectoryFacade } from './live-chat-directory.facade';
import { LiveChatThreadFacade } from './live-chat-thread.facade';

@Injectable({
  providedIn: 'root',
})
export class LiveChatFacade implements OnDestroy {
  private readonly store = inject(LiveChatStore);
  private readonly channels = inject(LiveChatChannelsFacade);
  private readonly thread = inject(LiveChatThreadFacade);
  private readonly directory = inject(LiveChatDirectoryFacade);
  private readonly realtime = inject(RealtimeService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  private subscriptionErrorSub: Subscription | null = null;

  readonly tabs = this.store.tabs;
  readonly activeTabKey = this.store.activeTabKey;
  readonly activeTab = this.store.activeTab;
  readonly entries = this.store.entries;
  readonly conversations = this.store.conversations;
  readonly conversation = this.store.conversation;
  readonly messages = this.store.messages;
  readonly messagesPage = this.store.messagesPage;
  readonly hasMoreMessages = this.store.hasMoreMessages;
  readonly corporateId = this.store.corporateId;
  readonly loadingDirectory = this.store.loadingDirectory;
  readonly loadingList = this.store.loadingList;
  readonly loadingMessages = this.store.loadingMessages;
  readonly loadingOlderMessages = this.store.loadingOlderMessages;
  readonly sending = this.store.sending;
  readonly role = this.store.role;
  readonly readOnly = this.store.readOnly;
  readonly nowTick = this.directory.nowTick;

  constructor() {
    this.subscriptionErrorSub = this.realtime.subscriptionErrors.subscribe((error) => {
      this.toastr.error(
        error.message || this.translate.instant('ERROR') || 'Error',
        this.translate.instant('ERROR') || 'Error',
      );
    });
  }

  loadDirectory(): void {
    this.directory.loadDirectory();
  }

  selectTab(tab: ChatTab): void {
    this.directory.selectTab(tab);
  }

  setCorporateFilter(corporateId: number | null): void {
    this.directory.setCorporateFilter(corporateId);
  }

  openEntry(entry: DirectoryEntry): void {
    this.directory.openEntry(entry);
  }

  openConversationRow(conversation: Conversation): void {
    this.directory.openConversationRow(conversation);
  }

  loadOlderMessages(): void {
    this.thread.loadOlderMessages();
  }

  enterConversation(
    conversationId: number | string,
    options?: { markRead?: boolean; conversation?: Conversation },
  ): void {
    this.thread.enterConversation(conversationId, options);
  }

  formatListTime(
    lastMessageAt: string | null | undefined,
    fallbackLabel?: string | null,
  ): string {
    return this.directory.formatListTime(lastMessageAt, fallbackLabel);
  }

  sendMessage(
    conversationId: number | string,
    body: SendMessagePayload | FormData,
  ): Observable<ApiResponse<ChatMessage> | null> {
    return this.thread.sendMessage(conversationId, body);
  }

  markRead(conversationId: number | string, payload?: MarkReadPayload): void {
    this.thread.markRead(conversationId, payload);
  }

  endChat(conversationId: number | string, payload?: EndConversationPayload): void {
    this.thread.endChat(conversationId, payload);
  }

  startRealtime(conversationId: number | string): void {
    this.channels.startRealtime(conversationId);
  }

  startInboxRealtime(): void {
    this.channels.startInboxRealtime();
  }

  stopRealtime(): void {
    this.channels.stopRealtime();
  }

  stopInboxRealtime(): void {
    this.channels.stopInboxRealtime();
  }

  closeConversation(): void {
    this.thread.cancelLoadOlderMessages();
    this.channels.stopRealtime();
    this.store.clearThread();
  }

  clear(): void {
    this.thread.cancelLoadOlderMessages();
    this.channels.stopRealtime();
    this.channels.stopInboxRealtime();
    this.directory.stopNowTicker();
    this.store.clear();
  }

  ngOnDestroy(): void {
    this.subscriptionErrorSub?.unsubscribe();
    this.subscriptionErrorSub = null;
    this.thread.ngOnDestroy();
    this.directory.ngOnDestroy();
    this.clear();
  }
}

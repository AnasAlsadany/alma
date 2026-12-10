import { inject, Injectable, OnDestroy, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize, interval, Subscription } from 'rxjs';
import { LiveChatService } from '../../api/live-chat.service';
import type {
  ChatTab,
  Conversation,
  DirectoryEntry,
} from '../../models/live-chat-api.model';
import { extractConversations } from '../../utils/live-chat-extract.util';
import { formatChatRelativeTime } from '../../utils/live-chat-time.util';
import { toastLiveChatError } from '../../utils/live-chat-toast.util';
import { normalizeDirectoryEntries } from '../../utils/live-chat-ui.util';
import { LiveChatStore } from '../state/live-chat.store';
import { LiveChatChannelsFacade } from './live-chat-channels.facade';
import { LiveChatThreadFacade } from './live-chat-thread.facade';

const LIST_TIME_TICK_MS = 30_000;

@Injectable({
  providedIn: 'root',
})
export class LiveChatDirectoryFacade implements OnDestroy {
  private readonly api = inject(LiveChatService);
  private readonly store = inject(LiveChatStore);
  private readonly channels = inject(LiveChatChannelsFacade);
  private readonly thread = inject(LiveChatThreadFacade);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  private nowTickSub: Subscription | null = null;
  private readonly _nowTick = signal(Date.now());

  readonly nowTick = this._nowTick.asReadonly();

  loadDirectory(): void {
    this.store.setLoadingDirectory(true);
    this.api
      .getDirectory()
      .pipe(finalize(() => this.store.setLoadingDirectory(false)))
      .subscribe({
        next: (response) => {
          const directory = response.data;
          const tabs = (directory?.tabs ?? []).map((tab) =>
            tab.type === 'people'
              ? { ...tab, entries: normalizeDirectoryEntries(tab.entries) }
              : tab,
          );
          this.store.setDirectory(tabs, directory?.role ?? '', directory?.read_only ?? false);
          this.channels.startInboxRealtime();
          this.startNowTicker();
          if (tabs.length) {
            this.selectTab(tabs[0]);
          } else {
            this.store.setActiveTabKey(null);
            this.store.setEntries([]);
            this.store.setConversations([]);
          }
        },
        error: (err) => {
          this.toastError(err, 'Failed to load chat directory');
        },
      });
  }

  selectTab(tab: ChatTab): void {
    this.channels.stopRealtime();
    this.store.clearThread();
    this.store.setActiveTabKey(tab.key);
    this.store.setCorporateId(null);

    const activeTab = this.store.activeTab() ?? tab;

    if (activeTab.type === 'people') {
      this.store.setConversations([]);
      this.store.setEntries(normalizeDirectoryEntries(activeTab.entries));
      return;
    }

    this.store.setEntries([]);
    this.loadConversationsTab(activeTab);
  }

  setCorporateFilter(corporateId: number | null): void {
    this.store.setCorporateId(corporateId);
    const tab = this.store.activeTab();
    if (tab?.type === 'conversations') {
      this.loadConversationsTab(tab);
    }
  }

  openEntry(entry: DirectoryEntry): void {
    if (
      entry.conversation_id != null
      && String(this.store.conversation()?.id) === String(entry.conversation_id)
    ) {
      return;
    }

    if (entry.conversation_id === null) {
      this.api.openConversationWith({ user_id: entry.user_id }).subscribe({
        next: (response) => {
          const conversation = response.data;
          if (!conversation) {
            return;
          }
          this.store.updateEntryConversation(entry.user_id, conversation.id);
          this.thread.enterConversation(conversation.id, {
            markRead: true,
            conversation,
          });
        },
        error: (err) => {
          this.toastError(err, 'Failed to open conversation');
        },
      });
      return;
    }

    this.thread.enterConversation(entry.conversation_id, { markRead: true });
  }

  openConversationRow(conversation: Conversation): void {
    this.thread.enterConversation(conversation.id, {
      markRead: true,
      conversation,
    });
  }

  formatListTime(
    lastMessageAt: string | null | undefined,
    fallbackLabel?: string | null,
  ): string {
    this._nowTick();
    return (
      formatChatRelativeTime(lastMessageAt, this._nowTick())
      || fallbackLabel
      || ''
    );
  }

  stopNowTicker(): void {
    this.nowTickSub?.unsubscribe();
    this.nowTickSub = null;
  }

  ngOnDestroy(): void {
    this.stopNowTicker();
  }

  private startNowTicker(): void {
    if (this.nowTickSub) {
      return;
    }
    this._nowTick.set(Date.now());
    this.nowTickSub = interval(LIST_TIME_TICK_MS).subscribe(() => {
      this._nowTick.set(Date.now());
    });
  }

  private loadConversationsTab(tab: ChatTab): void {
    if (!tab.endpoint) {
      this.store.setConversations([]);
      return;
    }

    this.store.setLoadingList(true);
    this.api
      .getConversationsByEndpoint(tab.endpoint, this.store.corporateId())
      .pipe(finalize(() => this.store.setLoadingList(false)))
      .subscribe({
        next: (response) => {
          this.store.setConversations(extractConversations(response.data));
        },
        error: (err) => {
          this.store.setConversations([]);
          this.toastError(err, 'Failed to load conversations');
        },
      });
  }

  private toastError(err: unknown, fallback: string): void {
    toastLiveChatError(this.toastr, this.translate, err, fallback);
  }
}

import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getInitials } from 'src/app/shared/utils/text.util';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { LiveChatFacade } from '../../../services/store/facade/live-chat.facade';
import { MessageItemComponent } from '../message-item/message-item.component';

@Component({
  selector: 'app-message-list',
  imports: [CommonModule, TranslateModule, MessageItemComponent],
  templateUrl: './message-list.component.html',
  styleUrl: './message-list.component.css',
})
export class MessageListComponent {
  private readonly facade = inject(LiveChatFacade);
  private readonly authService = inject(AuthService);

  private readonly messagesContainer =
    viewChild<ElementRef<HTMLDivElement>>('chatMessagesContainer');

  readonly messages = this.facade.messages;
  readonly loadingOlderMessages = this.facade.loadingOlderMessages;
  readonly currentUserInitials = getInitials(
    this.authService.getCurrentUser()?.name || 'Me',
  );

  private previousConversationId: number | null = null;
  private previousMessageCount = 0;
  private pendingScrollRestore: { height: number; top: number } | null = null;
  private stickToBottom = true;

  constructor() {
    afterRenderEffect(() => {
      const messages = this.messages();
      const conversationId = this.facade.conversation()?.id ?? null;
      const container = this.messagesContainer()?.nativeElement;
      if (!container) {
        return;
      }

      if (conversationId !== this.previousConversationId) {
        this.previousConversationId = conversationId;
        this.previousMessageCount = messages.length;
        this.pendingScrollRestore = null;
        this.stickToBottom = true;
        container.scrollTop = container.scrollHeight;
        this.maybeLoadOlderIfCannotScroll(container);
        return;
      }

      if (this.pendingScrollRestore) {
        const { height, top } = this.pendingScrollRestore;
        container.scrollTop = container.scrollHeight - height + top;
        this.pendingScrollRestore = null;
        this.previousMessageCount = messages.length;
        this.maybeLoadOlderIfCannotScroll(container);
        return;
      }

      if (messages.length > this.previousMessageCount && this.stickToBottom) {
        container.scrollTop = container.scrollHeight;
      }

      this.previousMessageCount = messages.length;
    });
  }

  onMessagesScroll(event: Event): void {
    const container = event.currentTarget as HTMLElement;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    this.stickToBottom = distanceFromBottom < 120;

    if (container.scrollTop > 120) {
      return;
    }

    this.requestOlderMessages(container);
  }

  private maybeLoadOlderIfCannotScroll(container: HTMLElement): void {
    if (container.scrollHeight > container.clientHeight + 8) {
      return;
    }
    this.requestOlderMessages(container);
  }

  private requestOlderMessages(container: HTMLElement): void {
    if (
      !this.facade.hasMoreMessages()
      || this.facade.loadingOlderMessages()
      || this.facade.loadingMessages()
    ) {
      return;
    }

    this.pendingScrollRestore = {
      height: container.scrollHeight,
      top: container.scrollTop,
    };
    this.facade.loadOlderMessages();
  }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getInitials } from 'src/app/shared/utils/text.util';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import type { Conversation } from '../../../services/models/live-chat-api.model';
import { LiveChatFacade } from '../../../services/store/facade/live-chat.facade';
import {
  getConversationContactName,
  hideBrokenImage,
  isSelectedConversationRow,
} from '../../../services/utils/live-chat-ui.util';

@Component({
  selector: 'app-conversation-list',
  imports: [CommonModule, TranslateModule],
  templateUrl: './conversation-list.component.html',
  styleUrl: './conversation-list.component.css',
})
export class ConversationListComponent {
  private readonly facade = inject(LiveChatFacade);
  private readonly authService = inject(AuthService);

  readonly conversations = this.facade.conversations;
  readonly conversation = this.facade.conversation;
  readonly loadingList = this.facade.loadingList;

  private readonly currentUserId = this.authService.getCurrentUser()?.id ?? null;

  getInitials = getInitials;

  contactName(row: Conversation): string {
    return getConversationContactName(row, this.currentUserId);
  }

  formatListTime(
    lastMessageAt: string | null | undefined,
    fallbackLabel?: string | null,
  ): string {
    return this.facade.formatListTime(lastMessageAt, fallbackLabel);
  }

  selectConversation(row: Conversation): void {
    this.facade.openConversationRow(row);
  }

  isSelected(row: Conversation): boolean {
    return isSelectedConversationRow(row, this.conversation());
  }

  onImageError(event: Event): void {
    hideBrokenImage(event);
  }
}

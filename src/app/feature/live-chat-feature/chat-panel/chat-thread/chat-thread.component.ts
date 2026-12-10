import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getInitials } from 'src/app/shared/utils/text.util';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import type { Conversation } from '../../services/models/live-chat-api.model';
import { LiveChatFacade } from '../../services/store/facade/live-chat.facade';
import {
  canEndChat as canEndChatUtil,
  getConversationContactName,
  hideBrokenImage,
} from '../../services/utils/live-chat-ui.util';
import { ChatComposerComponent } from './chat-composer/chat-composer.component';
import { MessageListComponent } from './message-list/message-list.component';

@Component({
  selector: 'app-chat-thread',
  imports: [
    CommonModule,
    TranslateModule,
    MessageListComponent,
    ChatComposerComponent,
  ],
  templateUrl: './chat-thread.component.html',
  styleUrl: './chat-thread.component.css',
})
export class ChatThreadComponent {
  private readonly facade = inject(LiveChatFacade);
  private readonly authService = inject(AuthService);

  readonly conversation = this.facade.conversation;

  private readonly currentUserId = this.authService.getCurrentUser()?.id ?? null;

  getInitials = getInitials;

  contactName(conversation: Conversation): string {
    return getConversationContactName(conversation, this.currentUserId);
  }

  canEndChat(): boolean {
    return canEndChatUtil(this.conversation());
  }

  closeConversation(): void {
    this.facade.closeConversation();
  }

  endChat(): void {
    const conversation = this.conversation();
    if (!conversation || !this.canEndChat()) {
      return;
    }
    this.facade.endChat(conversation.id);
  }

  onImageError(event: Event): void {
    hideBrokenImage(event);
  }
}

import { Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { UrlUtils } from 'src/app/core/utils/url.utils';
import {
  getFileIcon,
  isImageMime,
} from 'src/app/shared/utils/file.util';
import { getInitials } from 'src/app/shared/utils/text.util';
import type { Attachment, ChatMessage } from '../../../services/models/live-chat-api.model';
import {
  hideBrokenImage,
  isMessageFromUser,
} from '../../../services/utils/live-chat-ui.util';

@Component({
  selector: 'app-message-item',
  imports: [CommonModule],
  templateUrl: './message-item.component.html',
  styleUrl: './message-item.component.css',
})
export class MessageItemComponent {
  private readonly authService = inject(AuthService);

  readonly message = input.required<ChatMessage>();
  readonly currentUserInitials = input('Me');

  private readonly currentUserId = this.authService.getCurrentUser()?.id ?? null;

  readonly fromMe = computed(() =>
    isMessageFromUser(this.message(), this.currentUserId),
  );

  getFileIcon = getFileIcon;
  getInitials = getInitials;

  resolveUrl(url: string | null | undefined): string {
    return UrlUtils.getSafeImageUrl(url);
  }

  isImageAttachment(attachment: Attachment): boolean {
    return (
      isImageMime(attachment.mime)
      || attachment.kind === 'image'
      || /\.(png|jpe?g|gif|webp)$/i.test(attachment.original_name || '')
    );
  }

  onImageError(event: Event): void {
    hideBrokenImage(event);
  }
}

import { Component, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  createPendingAttachment,
  formatFileSize,
  getFileIcon,
  type PendingFileAttachment,
} from 'src/app/shared/utils/file.util';
import { LiveChatFacade } from '../../../services/store/facade/live-chat.facade';
import {
  buildMessageBody,
  canShowComposer as canShowComposerUtil,
  revokePreviewUrls,
} from '../../../services/utils/live-chat-ui.util';

@Component({
  selector: 'app-chat-composer',
  imports: [CommonModule, TranslateModule],
  templateUrl: './chat-composer.component.html',
  styleUrl: './chat-composer.component.css',
})
export class ChatComposerComponent implements OnDestroy {
  private readonly facade = inject(LiveChatFacade);

  readonly activeTab = this.facade.activeTab;
  readonly conversation = this.facade.conversation;

  readonly messageText = signal('');
  readonly selectedFiles = signal<PendingFileAttachment[]>([]);

  getFileIcon = getFileIcon;
  formatFileSize = formatFileSize;

  canShowComposer(): boolean {
    return canShowComposerUtil(this.activeTab(), this.conversation());
  }

  sendMessage(): void {
    const conversation = this.conversation();
    if (!conversation || !this.canShowComposer()) {
      return;
    }

    const text = this.messageText().trim();
    const files = this.selectedFiles();
    if (!text && files.length === 0) {
      return;
    }

    const body = buildMessageBody(text, files);
    this.messageText.set('');
    this.clearSelectedFiles();

    this.facade.sendMessage(conversation.id, body).subscribe();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) {
      return;
    }
    const pending = createPendingAttachment(input.files[0]);
    this.selectedFiles.update((files) => [...files, pending]);
    input.value = '';
  }

  removeFile(fileId: string): void {
    const file = this.selectedFiles().find((item) => item.id === fileId);
    if (file?.preview_url) {
      URL.revokeObjectURL(file.preview_url);
    }
    this.selectedFiles.update((files) => files.filter((item) => item.id !== fileId));
  }

  ngOnDestroy(): void {
    this.clearSelectedFiles();
  }

  private clearSelectedFiles(): void {
    revokePreviewUrls(this.selectedFiles());
    this.selectedFiles.set([]);
  }
}

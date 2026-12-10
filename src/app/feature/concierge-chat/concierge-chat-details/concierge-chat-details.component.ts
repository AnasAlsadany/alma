import {
  Component,
  signal,
  ViewChild,
  ElementRef,
  OnInit,
  OnDestroy,
  AfterViewInit,
  inject,
  computed,
  effect,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { FileSizePipe } from '../../../shared/pipes/file-size.pipe';
import {
  createPendingAttachment,
  getFileIcon,
  isAllowedFile,
  isImageMime,
} from '../../../shared/utils/file.util';
import { getInitials } from '../../../shared/utils/text.util';
import { UrlUtils } from 'src/app/core/utils/url.utils';
import { AuthService } from '../../Auth/auth.service';
import { DelegatedAccessService } from '../../delegated-access/delegated-access.service';
import { ConciergeDetailFacade } from '../services/store/facade/concierge-detail.facade';
import { ConciergeChatFacade } from '../services/store/facade/concierge-chat.facade';
import type {
  ChatMessage,
  PendingAttachment,
} from '../services/models/concierge-chat-api.model';
import { isConciergeQueueClosed } from '../services/utils/concierge-queue-status';
import { ConciergeQueueStatusPillComponent } from '../components/concierge-queue-status-pill/concierge-queue-status-pill.component';

@Component({
  selector: 'app-concierge-chat-details',
  imports: [
    CommonModule,
    FormsModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    FileSizePipe,
    ConciergeQueueStatusPillComponent,
  ],
  templateUrl: './concierge-chat-details.component.html',
  styleUrl: './concierge-chat-details.component.css',
})
export class ConciergeChatDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chatMessagesContainer') chatMessagesContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('fileInput') fileInputRef?: ElementRef<HTMLInputElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly detailFacade = inject(ConciergeDetailFacade);
  private readonly chatFacade = inject(ConciergeChatFacade);

  readonly request = this.detailFacade.request;
  readonly loading = this.detailFacade.loading;
  readonly messages = this.chatFacade.messages;
  readonly messagesLoading = this.chatFacade.loading;
  readonly sending = this.chatFacade.sending;

  readonly isClosed = computed(() => isConciergeQueueClosed(this.request()));
  readonly currentUserId = signal<number | null>(this.authService.getCurrentUser()?.id ?? null);
  readonly conciergeListRoute = computed(() => {
    const role = this.authService.getCurrentUser()?.role;
    if (role === 'corporate_admin' || this.delegated.managesCorporate()) {
      return '/corporate/concierge-chat';
    }
    if (role === 'employee') {
      return '/staff/concierge-chat';
    }
    return '/alma/concierge-chat';
  });

  readonly messageText = signal('');
  readonly selectedFiles = signal<PendingAttachment[]>([]);
  readonly surveyRating = signal(5);
  readonly surveyReview = signal('');

  private loadedConversationId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private stickToBottom = true;

  getFileIcon = getFileIcon;
  isImageMime = isImageMime;
  getInitials = getInitials;

  // Load messages whenever the request's conversation changes (field effect keeps constructor empty).
  private readonly loadMessagesEffect = effect(() => {
    const conversationId = this.request()?.conversation_id ?? null;
    if (conversationId && conversationId !== this.loadedConversationId) {
      this.loadedConversationId = conversationId;
      this.stickToBottom = true;
      this.chatFacade.loadMessages(conversationId);
      this.chatFacade.markRead(conversationId);
    }
  });

  // Re-stick to bottom when the message list changes after a load completes.
  private readonly stickOnMessagesEffect = effect(() => {
    const messageCount = this.messages().length;
    const isLoading = this.messagesLoading();
    if (isLoading || messageCount === 0) {
      return;
    }
    this.stickToBottom = true;
    this.scrollToBottom();
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.router.navigate(['../'], { relativeTo: this.route });
        return;
      }
      this.loadedConversationId = null;
      this.detailFacade.load(id);
      this.detailFacade.startRealtime();
    });
  }

  ngAfterViewInit(): void {
    const container = this.chatMessagesContainer?.nativeElement;
    if (!container) {
      return;
    }

    // Keep the thread pinned to the newest message as content height changes
    // (late-loading images, incoming realtime messages), unless the user scrolled up.
    this.resizeObserver = new ResizeObserver(() => {
      if (this.stickToBottom) {
        this.scrollToBottom();
      }
    });
    this.resizeObserver.observe(container);

    container.addEventListener('scroll', this.onContainerScroll);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.chatMessagesContainer?.nativeElement?.removeEventListener(
      'scroll',
      this.onContainerScroll,
    );
    this.detailFacade.clear();
    this.chatFacade.clear();
  }

  CloseTicket(): void {
    const request = this.request();
    if (!request || this.isClosed()) {
      return;
    }
    this.detailFacade.close(request.id).subscribe({
      next: (response) => {
        if (response) {
          this.stickToBottom = true;
          this.scrollToBottom();
        }
      },
    });
  }

  submitSurvey(): void {
    const request = this.request();
    if (!request || !this.isClosed()) {
      return;
    }
    this.detailFacade.submitSurvey(request.id, {
      rating: this.surveyRating(),
      review: this.surveyReview() || undefined,
    });
  }

  sendMessage(): void {
    const request = this.request();
    if (!request || this.isClosed()) {
      return;
    }

    const text = this.messageText().trim();
    const files = this.selectedFiles();
    if (!text && files.length === 0) {
      return;
    }

    const body = this.buildMessageBody(text, files);
    this.stickToBottom = true;
    this.chatFacade.sendMessage(request.conversation_id, body).subscribe({
      next: (response) => {
        if (response) {
          this.messageText.set('');
          this.selectedFiles.set([]);
          this.clearFileInput();
          this.scrollToBottom();
        }
      },
    });
  }

  isFromMe(senderId: number): boolean {
    return this.currentUserId() === senderId;
  }

  resolveAttachmentUrl(url: string | null | undefined): string {
    return UrlUtils.getSafeImageUrl(url);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) {
      return;
    }

    const file = input.files[0];
    if (!isAllowedFile(file)) {
      return;
    }

    this.selectedFiles.update((files) => [...files, createPendingAttachment(file)]);
  }

  removeFile(fileId: string): void {
    const file = this.selectedFiles().find((f) => f.id === fileId);
    if (file?.preview_url) {
      URL.revokeObjectURL(file.preview_url);
    }
    this.selectedFiles.update((files) => files.filter((f) => f.id !== fileId));
  }

  clearFileInput(): void {
    const fileInput = this.fileInputRef?.nativeElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  trackByMessageId(_index: number, message: ChatMessage): number {
    return message.id;
  }

  trackByPendingId(_index: number, file: PendingAttachment): string {
    return file.id;
  }

  scrollToBottom(smooth = false): void {
    const container = this.chatMessagesContainer?.nativeElement;
    if (!container) {
      return;
    }
    if (smooth) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    } else {
      container.scrollTop = container.scrollHeight;
    }
  }

  private buildMessageBody(text: string, files: PendingAttachment[]): FormData | { body: string } {
    if (files.length === 0) {
      return { body: text };
    }
    const formData = new FormData();
    if (text) {
      formData.append('body', text);
    }
    files.forEach((item) => formData.append('attachments[]', item.file));
    return formData;
  }

  private readonly onContainerScroll = (): void => {
    const container = this.chatMessagesContainer?.nativeElement;
    if (!container) {
      return;
    }
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    // Treat "near bottom" as sticky so auto-scroll resumes once the user returns.
    this.stickToBottom = distanceFromBottom < 80;
  };
}

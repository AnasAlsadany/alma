import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";

interface ChatMessage {
  id: string;
  text: string;
  timestamp: string;
  isFromMe: boolean;
  senderName?: string;
  senderAvatar?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
}

interface SelectedFile {
  id: string;
  file: File;
  previewUrl?: string;
  type: 'image' | 'file';
  name: string;
}

@Component({
  selector: 'app-concierge-chat-details',
  imports: [CommonModule, PageHeadComponent, TranslateModule, CustomBtnComponent],
  templateUrl: './concierge-chat-details.component.html',
  styleUrl: './concierge-chat-details.component.css',
})
export class ConciergeChatDetailsComponent implements AfterViewChecked {
  @ViewChild('chatMessagesContainer') chatMessagesContainer!: ElementRef<HTMLDivElement>;

  conciergeChatDetails: any = {
    requestId: 17945,
    corporateName: 'Aurex Consulting Group',
    requestDate: '14/05/2025',
    travelerName: 'Ahmed Ali',
    tripStartDate: '18/05/2025',
    requestType: 'New Trip',
    category: 'Flight',
    surveyRating: 4,
    status: 'Open',
  };

  selectedChatId = signal<string | null>(null);
  messageText = signal<string>('');
  selectedFiles = signal<SelectedFile[]>([]);
  messages: ChatMessage[] = [];
  private shouldScrollToBottom = false;

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadConciergeChatDetails(id);
      } else {
        this.router.navigate(['/alma/concierge-chat'], { relativeTo: this.route });
      }
    });

    // Initialize chat with traveler's name
    this.selectedChatId.set(this.conciergeChatDetails.travelerName);

    // Initialize messages
    this.messages = [
      {
        id: '1',
        text: 'Hello, I need help with my booking',
        timestamp: '12:30',
        isFromMe: false,
        senderName: this.conciergeChatDetails.travelerName
      },
      {
        id: '2',
        text: 'Hi, how can I assist you today?',
        timestamp: '12:32',
        isFromMe: true
      },
    ];

    // Scroll to bottom after initialization
    setTimeout(() => {
      this.scrollToBottom();
    }, 100);
  }

  private loadConciergeChatDetails(id: string) {
    // In a real application, fetch concierge chat details from API
    // For demo purposes, update the ID if different
    if (id !== this.conciergeChatDetails.requestId) {
      this.conciergeChatDetails = {
        ...this.conciergeChatDetails,
        requestId: id,
        corporateName: 'Aurex Consulting Group',
        requestDate: '14/05/2025',
        tripStartDate: '18/05/2025',
        requestType: 'New Trip',
        category: 'Flight',
        surveyRating: 4,
        status: 'Open',
      };
    }
  }

  CloseTicket() {
    console.log('Close Ticket');
  }

  sendMessage(): void {
    const text = this.messageText().trim();
    const files = this.selectedFiles();

    if (!text && files.length === 0) return;

    // Send message with text if available
    if (text) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        text,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        isFromMe: true
      };
      this.messages.push(newMessage);
    }

    // Send files if any
    files.forEach((selectedFile) => {
      const fileMessage: ChatMessage = {
        id: Date.now().toString() + '-' + selectedFile.id,
        text: text || '',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        isFromMe: true,
        fileUrl: selectedFile.previewUrl,
        fileName: selectedFile.name,
        fileType: selectedFile.type
      };
      this.messages.push(fileMessage);
    });

    this.messageText.set('');
    this.selectedFiles.set([]);
    this.clearFileInput();

    // Scroll to bottom after sending message
    setTimeout(() => {
      this.scrollToBottom(true);
    }, 100);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  formatTime(timestamp: string): string {
    return timestamp;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const fileId = Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9);

    const isImage = file.type.startsWith('image/');
    const selectedFile: SelectedFile = {
      id: fileId,
      file,
      type: isImage ? 'image' : 'file',
      name: file.name
    };

    // Create preview URL for images
    if (isImage) {
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) {
          selectedFile.previewUrl = e.target.result as string;
          this.selectedFiles.update(files => [...files, selectedFile]);
        }
      };
      reader.readAsDataURL(file);
    } else {
      // For non-image files, add directly
      this.selectedFiles.update(files => [...files, selectedFile]);
    }
  }

  removeFile(fileId: string): void {
    const file = this.selectedFiles().find(f => f.id === fileId);
    if (file?.previewUrl) {
      URL.revokeObjectURL(file.previewUrl);
    }
    this.selectedFiles.update(files => files.filter(f => f.id !== fileId));
  }

  clearFileInput(): void {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getFileIcon(fileType: string): string {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('doc')) return '📝';
    return '📎';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  scrollToBottom(smooth: boolean = false): void {
    if (this.chatMessagesContainer?.nativeElement) {
      const container = this.chatMessagesContainer.nativeElement;
      if (smooth) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      } else {
        container.scrollTop = container.scrollHeight;
      }
    }
  }
}

import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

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

interface ChatConversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

interface SelectedFile {
  id: string;
  file: File;
  previewUrl?: string;
  type: 'image' | 'file';
  name: string;
}

@Component({
  selector: 'app-platform-chat',
  imports: [CommonModule, TranslateModule],
  templateUrl: './platform-chat.component.html',
  styleUrl: './platform-chat.component.css'
})
export class PlatformChatComponent implements AfterViewChecked {
  @ViewChild('chatMessagesContainer') chatMessagesContainer!: ElementRef<HTMLDivElement>;

  selectedChatId = signal<string | null>(null);
  messageText = signal<string>('');
  selectedFiles = signal<SelectedFile[]>([]);
  private shouldScrollToBottom = false;
  private previousChatId: string | null = null;

  chatList: ChatConversation[] = [
    {
      id: '1',
      name: 'Aisha Al-Saud',
      avatar: '',
      lastMessage: 'Perfect. Thanks for the help!',
      timestamp: '45 min',
      unreadCount: 0,
      messages: [
        { id: '1', text: 'Hello, Ahmed Raisi', timestamp: '12:30', isFromMe: false, senderName: 'Aisha Al-Saud' },
        { id: '2', text: 'Hi Aisha', timestamp: '12:32', isFromMe: true },
        { id: '3', text: "I'd like to confirm my flight booking to Dubai.", timestamp: '12:34', isFromMe: false, senderName: 'Aisha Al-Saud' },
        { id: '4', text: 'Sure, I can help you with that. Could you please share your PNR or ticket number?', timestamp: '12:40', isFromMe: true },
        { id: '5', text: 'Yes, the PNR is WP90CZ.', timestamp: '12:34', isFromMe: false, senderName: 'Aisha Al-Saud' },
        { id: '6', text: "You'll receive a reminder via email and SMS.", timestamp: '12:40', isFromMe: true },
        { id: '7', text: 'Perfect. Thanks for the help!', timestamp: '12:45', isFromMe: false, senderName: 'Aisha Al-Saud' },
      ]
    },
    {
      id: '2',
      name: 'Faisal Al-Qahtani',
      avatar: '',
      lastMessage: 'Yes, you can add up to 20kg of...',
      timestamp: '45 min',
      unreadCount: 2,
      messages: []
    },
    {
      id: '3',
      name: 'Omar Al-Dosari',
      avatar: '',
      lastMessage: 'Thanks! Also, when does online...',
      timestamp: '02:45 pm',
      unreadCount: 0,
      messages: []
    },
    {
      id: '4',
      name: 'Huda Al-Otaibi',
      avatar: '',
      lastMessage: "Hi, I'd like to confirm my flight...",
      timestamp: '10:20 am',
      unreadCount: 0,
      messages: []
    },
    {
      id: '5',
      name: 'Aisha Al-Saud',
      avatar: '',
      lastMessage: 'Online check-in opens 48 hours...',
      timestamp: '8:08 am',
      unreadCount: 0,
      messages: []
    },
    {
      id: '6',
      name: 'Abdullah Al-Rashid',
      avatar: '',
      lastMessage: "Hi, I'd like to confirm my flight...",
      timestamp: 'Yesterday',
      unreadCount: 0,
      messages: []
    },
    {
      id: '7',
      name: 'Yasir Al-Fahad',
      avatar: '',
      lastMessage: 'Yes, you can add up to 20kg of asdasdasdassddads',
      timestamp: '2 days ago',
      unreadCount: 0,
      messages: []
    },
    {
      id: '8',
      name: 'Fatima Al-Rashid',
      avatar: '',
      lastMessage: 'Thanks! Also, when does online...',
      timestamp: '2 days ago',
      unreadCount: 0,
      messages: []
    }
  ];

  getSelectedChat(): ChatConversation | null {
    const id = this.selectedChatId();
    return id ? this.chatList.find(chat => chat.id === id) || null : null;
  }

  selectChat(chatId: string): void {
    // Check if it's a different chat
    if (this.previousChatId !== chatId) {
      this.previousChatId = chatId;
      this.selectedChatId.set(chatId);
      // Scroll to bottom when opening a new chat
      setTimeout(() => {
        this.scrollToBottom();
      }, 100);
    }
  }

  sendMessage(): void {
    const text = this.messageText().trim();
    const files = this.selectedFiles();

    if ((!text && files.length === 0) || !this.selectedChatId()) return;

    const chat = this.getSelectedChat();
    if (!chat) return;

    // Send message with text if available
    if (text) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        text,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        isFromMe: true
      };
      chat.messages.push(newMessage);
      chat.lastMessage = text;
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
      chat.messages.push(fileMessage);

      if (!text) {
        chat.lastMessage = selectedFile.type === 'image' ? '📷 Photo' : `📎 ${selectedFile.name}`;
      }
    });

    chat.timestamp = 'now';
    this.messageText.set('');
    this.selectedFiles.set([]);
    this.clearFileInput();

    // Scroll to bottom after sending message (smooth scroll)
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

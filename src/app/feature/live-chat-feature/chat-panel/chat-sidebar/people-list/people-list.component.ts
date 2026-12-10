import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { getInitials } from 'src/app/shared/utils/text.util';
import type { DirectoryEntry } from '../../../services/models/live-chat-api.model';
import { LiveChatFacade } from '../../../services/store/facade/live-chat.facade';
import {
  hideBrokenImage,
  isSelectedDirectoryEntry,
} from '../../../services/utils/live-chat-ui.util';

@Component({
  selector: 'app-people-list',
  imports: [CommonModule, TranslateModule],
  templateUrl: './people-list.component.html',
  styleUrl: './people-list.component.css',
})
export class PeopleListComponent {
  private readonly facade = inject(LiveChatFacade);

  readonly entries = this.facade.entries;
  readonly conversation = this.facade.conversation;

  getInitials = getInitials;

  formatListTime(
    lastMessageAt: string | null | undefined,
    fallbackLabel?: string | null,
  ): string {
    return this.facade.formatListTime(lastMessageAt, fallbackLabel);
  }

  selectEntry(entry: DirectoryEntry): void {
    this.facade.openEntry(entry);
  }

  isSelected(entry: DirectoryEntry): boolean {
    return isSelectedDirectoryEntry(entry, this.conversation());
  }

  onImageError(event: Event): void {
    hideBrokenImage(event);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

import { Announcement } from '../../models/announcement.model';

@Component({
  selector: 'app-announcement-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, TranslateModule, RouterLink],
  templateUrl: './announcement-card.component.html',
  styleUrl: './announcement-card.component.css',
})
export class AnnouncementCardComponent {
  readonly announcement = input.required<Announcement>();

  readonly expanded = signal(false);

  toggleExpanded(): void {
    this.expanded.update((v) => !v);
  }

  statusClass(): string {
    switch (this.announcement().status) {
      case 'published':
        return 'announcement-card-status--success';
      case 'scheduled':
        return 'announcement-card-status--warning';
      case 'draft':
      default:
        return 'announcement-card-status--neutral';
    }
  }
}

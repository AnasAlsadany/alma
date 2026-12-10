import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RoutingUtil } from '../../../../utils/routing.util';
import type { Hotel } from '../hotel-card-list/hotel-card-list.component';

@Component({
  selector: 'app-hotel-share-dialog',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-share-dialog.component.html',
  styleUrl: './hotel-share-dialog.component.css',
})
export class HotelShareDialogComponent {
  private readonly routingUtil = inject(RoutingUtil);

  hotel = input<Hotel | null>(null);

  closeDialog = output<void>();

  getShareUrl(): string {
    const h = this.hotel();
    if (!h) return window.location.href;
    const path = this.routingUtil.buildRoute(`hotels/details/${h.id}`);
    return `${window.location.origin}${path}`;
  }

  getShareText(): string {
    const h = this.hotel();
    if (!h) return '';
    const url = this.getShareUrl();
    return `${h.name} - ${h.location} ${url}`;
  }

  shareViaWhatsApp(): void {
    const text = encodeURIComponent(this.getShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
    this.closeDialog.emit();
  }

  shareViaEmail(): void {
    const subject = encodeURIComponent(this.hotel()?.name ?? 'Hotel');
    const body = encodeURIComponent(this.getShareText());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    this.closeDialog.emit();
  }

  copyLink(): void {
    const url = this.getShareUrl();
    try {
      navigator.clipboard?.writeText(url);
      this.closeDialog.emit();
    } catch (e) {
      console.warn('Copy not supported', e);
    }
  }

  onClose(): void {
    this.closeDialog.emit();
  }
}

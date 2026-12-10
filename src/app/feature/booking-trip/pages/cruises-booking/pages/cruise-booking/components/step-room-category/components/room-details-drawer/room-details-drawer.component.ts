import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface RoomDetail {
  id: number;
  title: string;
  price: number;
  images: string[];
  description: string;
  amenities: string[];
  size?: string;
  occupancy?: string;
  beds?: string;
  bathrooms?: string;
  features?: string[];
}

@Component({
  selector: 'app-room-details-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './room-details-drawer.component.html',
  styleUrl: './room-details-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoomDetailsDrawerComponent {
  room = input.required<RoomDetail>();
  close = output<void>();
  book = output<void>();

  currentImageIndex = signal(0);

  nextImage() {
    this.currentImageIndex.update(i => (i + 1) % this.room().images.length);
  }

  prevImage() {
    this.currentImageIndex.update(i => (i - 1 + this.room().images.length) % this.room().images.length);
  }
  
  selectImage(index: number) {
    this.currentImageIndex.set(index);
  }
}

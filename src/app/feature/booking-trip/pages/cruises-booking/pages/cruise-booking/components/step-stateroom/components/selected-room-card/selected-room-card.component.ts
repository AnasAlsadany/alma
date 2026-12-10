import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-selected-room-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './selected-room-card.component.html',
  styleUrl: './selected-room-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectedRoomCardComponent {
  readonly roomNumber = input('');
  readonly deck = input('');
  readonly location = input('');
  readonly price = input(0);
  readonly category = input('Interior');
  readonly images = input<string[]>([]);
  readonly isInPolicy = input(true);

  readonly currentImageIndex = signal(0);

  nextImage(event: Event): void {
    event.stopPropagation();
    const imgs = this.images();
    if (imgs.length > 1) {
      this.currentImageIndex.update((i) => (i + 1) % imgs.length);
    }
  }

  prevImage(event: Event): void {
    event.stopPropagation();
    const imgs = this.images();
    if (imgs.length > 1) {
      this.currentImageIndex.update(
        (i) => (i - 1 + imgs.length) % imgs.length,
      );
    }
  }
}

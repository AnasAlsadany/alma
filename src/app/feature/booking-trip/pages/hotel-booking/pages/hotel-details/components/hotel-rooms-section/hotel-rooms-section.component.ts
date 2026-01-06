import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoomCardComponent } from '../room-card/room-card.component';

@Component({
  selector: 'app-hotel-rooms-section',
  standalone: true,
  imports: [CommonModule, RoomCardComponent],
  template: `
    <h3 class="section-title">Rooms</h3>
    <div class="rooms-list d-flex flex-column gap-3">
      @for (room of rooms(); track room.id) {
        <app-room-card [room]="room"></app-room-card>
      }
    </div>
  `,
  styles: [`
    .section-title {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 16px;
      color: var(--secoundary-text);
    }
  `]
})
export class HotelRoomsSectionComponent {
  rooms = input.required<any[]>();
}


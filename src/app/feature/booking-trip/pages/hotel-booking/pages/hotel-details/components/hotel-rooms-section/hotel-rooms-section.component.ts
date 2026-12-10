import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { RoomCardComponent } from '../room-card/room-card.component';
import { HotelRoom, isHotelRoom } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, ARIA_LABELS } from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-rooms-section',
  standalone: true,
  imports: [CommonModule, RoomCardComponent, TranslateModule],
  templateUrl: './hotel-rooms-section.component.html',
  styleUrl: './hotel-rooms-section.component.css'
})
export class HotelRoomsSectionComponent {
  rooms = input.required<ReadonlyArray<HotelRoom>>();
  /** From hotel details parent (`policy.is_in_policy`). */
  isInPolicy = input<boolean>(true);

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly validatedRooms = computed<ReadonlyArray<HotelRoom>>(() => {
    const roomsData = this.rooms();
    return roomsData.filter(isHotelRoom);
  });

  readonly hasRooms = computed<boolean>(() => {
    return this.validatedRooms().length > 0;
  });

  trackByRoom(index: number, room: HotelRoom): number {
    return room.id;
  }
}

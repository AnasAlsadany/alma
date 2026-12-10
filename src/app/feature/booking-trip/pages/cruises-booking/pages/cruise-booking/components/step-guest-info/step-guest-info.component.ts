import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import { CruiseSearchStore } from '../../../../services/state/cruise-search.store';
import { GuestRoomConfigComponent, RoomConfig } from './components/guest-room-config/guest-room-config.component';

@Component({
  selector: 'app-step-guest-info',
  standalone: true,
  imports: [CommonModule, TranslateModule, GuestRoomConfigComponent],
  templateUrl: './step-guest-info.component.html',
  styleUrl: './step-guest-info.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepGuestInfoComponent implements OnInit {
  private readonly bookingService = inject(CruiseBookingService);
  private readonly searchStore = inject(CruiseSearchStore);

  readonly rooms = this.bookingService.rooms;

  constructor() {
    // Run before child ngOnInit so guest-room-config gets aligned initialRooms.
    this.syncRoomsWithSelectedTravelers();
  }

  ngOnInit(): void {
    this.bookingService.setStep(1);
  }

  onConfigChanged(rooms: RoomConfig[]): void {
    this.bookingService.rooms.set(rooms);
  }

  onApply(rooms: RoomConfig[]): void {
    this.bookingService.rooms.set(rooms);
  }

  /** Keep room occupancy in sync with selected travelers (API total_passengers rule). */
  private syncRoomsWithSelectedTravelers(): void {
    const travelerCount = this.searchStore.travelerIds().length;
    if (travelerCount <= 0) {
      return;
    }

    const current = this.bookingService.rooms();
    const sum = current.reduce(
      (acc, room) =>
        acc + (room.adults ?? 0) + (room.children ?? 0) + (room.infants ?? 0),
      0,
    );
    if (sum === travelerCount) {
      return;
    }

    const [first, ...rest] = current.length
      ? current
      : [{ id: 1, adults: 1, children: 0, infants: 0, price: 1630 }];
    const nonAdultsInFirst = (first.children ?? 0) + (first.infants ?? 0);
    const restSum = rest.reduce(
      (acc, room) =>
        acc + (room.adults ?? 0) + (room.children ?? 0) + (room.infants ?? 0),
      0,
    );
    const adultsForFirst = Math.max(1, travelerCount - restSum - nonAdultsInFirst);

    this.bookingService.rooms.set([
      { ...first, adults: adultsForFirst },
      ...rest,
    ]);
  }
}

import { Component, input, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { HotelDetailsDrawerComponent } from '../hotel-details-drawer/hotel-details-drawer.component';
import { HotelRoom, RoomOption, isHotelRoom } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, ARIA_LABELS } from '../../constants/hotel-details.constants';
import { RoutingUtil } from '../../../../../../utils/routing.util';
import { HotelSearchFacade } from '../../../../services/state/hotel-search.facade';
import { HotelBookingStateService } from '../../../../services/state/hotel-booking-state.service';
import { createDefaultHotelBookingState } from '../../../../services/models/hotel-booking-state.model';

@Component({
  selector: 'app-room-card',
  standalone: true,
  imports: [CommonModule, HotelDetailsDrawerComponent, TranslateModule],
  templateUrl: './room-card.component.html',
  styleUrl: './room-card.component.css'
})
export class RoomCardComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);

  room = input.required<HotelRoom>();
  /** Hotel-level in-policy flag from parent details page. */
  isInPolicy = input<boolean>(true);

  readonly isDrawerOpen = signal<boolean>(false);
  readonly selectedOption = signal<RoomOption | null>(null);

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly features = computed<ReadonlyArray<string>>(() => {
    return this.room().features || [];
  });

  readonly options = computed<ReadonlyArray<RoomOption>>(() => {
    return this.room().options || [];
  });

  readonly hasOptions = computed<boolean>(() => {
    return this.options().length > 0;
  });

  readonly roomImage = computed<string>(() => {
    return this.room().image || 'assets/FakeImage/hotel2.svg';
  });

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }

  onDrawerVisibleChange(visible: boolean): void {
    this.isDrawerOpen.set(visible);
  }

  navigateToBooking(option?: RoomOption): void {
    const hotelId = this.route.snapshot.params['id'];
    const roomData = this.room();

    if (!hotelId) {
      return;
    }

    if (option) {
      this.selectedOption.set(option);
    }

    const existingState = this.hotelBookingStateService.getState();
    const criteria = this.hotelSearchFacade.searchCriteria();

    const state = existingState
      ? {
          ...existingState,
          roomId: roomData.id,
          roomName: roomData.name,
        }
      : {
          ...createDefaultHotelBookingState(),
          checkInDate: criteria?.check_in_date ?? createDefaultHotelBookingState().checkInDate,
          checkOutDate: criteria?.check_out_date ?? createDefaultHotelBookingState().checkOutDate,
          adults: criteria?.adults ?? 1,
          children: criteria?.children ?? 0,
          rooms: criteria?.rooms ?? 1,
          roomId: roomData.id,
          roomName: roomData.name,
        };

    this.routingUtil.navigate(`hotels/details-booking/${hotelId}`, {
      state: this.hotelBookingStateService.stateSnapshot(state),
    });
  }

  formatInclusions(inclusions: ReadonlyArray<string>): string {
    if (!inclusions || inclusions.length === 0) {
      return '';
    }
    return inclusions.join(', ');
  }

  hasInclusions(option: RoomOption): boolean {
    return option.inclusions && option.inclusions.length > 0;
  }

  trackByFeature(index: number, feature: string): string {
    return `${feature}-${index}`;
  }

  trackByOption(index: number, option: RoomOption): string {
    return `${option.name}-${index}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/FakeImage/hotel2.svg';
    }
  }
}

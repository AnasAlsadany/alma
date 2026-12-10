import {
  Component,
  inject,
  ChangeDetectionStrategy,
  effect,
  OnInit,
  signal,
  DestroyRef,
  computed,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RoomGuestPickerComponent } from 'src/app/feature/booking-trip/components/home-search/hotels-search-tab/components/room-guest-picker/room-guest-picker.component';
import {
  HotelSearchService,
  HotelSearchStore,
  PopularLocation,
  Traveler,
} from '../../../../services';
import {
  parseRoomAndGuest,
  formatRoomAndGuest,
  formatDateForSearchBar,
  normalizeTravelerIds,
} from '../../../../utils/hotel-search.utils';
import { travelerIdsRequiredValidator } from '../../../../validators/hotel-search.validators';
import { BookingStateService } from '../../../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../../../shared/utils/trip-booking-type.util';

@Component({
  selector: 'app-searchbar-hotel-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RoomGuestPickerComponent,
  ],
  templateUrl: './searchbar-hotel-list.component.html',
  styleUrl: './searchbar-hotel-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarHotelListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly bookingState = inject(BookingStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly locations = signal<PopularLocation[]>([]);
  readonly travelers = signal<Traveler[]>([]);

  readonly locationOptions = computed<SelectOption[]>(() =>
    this.locations().map((loc) => ({
      value: loc.id,
      label: `${loc.city}, ${loc.country}`,
      group: loc.region,
    }))
  );

  readonly travelerOptions = computed<SelectOption[]>(() =>
    this.travelers().map((t) => ({
      value: t.id,
      label: t.name,
    }))
  );

  readonly hotelSearchForm = this.fb.group({
    location: ['', Validators.required],
    checkInDate: ['', Validators.required],
    checkOutDate: ['', Validators.required],
    traveler: this.fb.control<(string | number)[]>([], [
      travelerIdsRequiredValidator,
    ]),
    roomAndGuest: ['1 Room, 2 Adult, 1 Children', Validators.required],
  });

  constructor() {
    effect(() => {
      const criteria = this.hotelSearchStore.searchCriteria();
      const travelerIds = this.hotelSearchStore.travelerIds();
      if (!criteria) return;

      const travelerValue = travelerIds?.length
        ? travelerIds.map((id) =>
            typeof id === 'number' ? id : String(id)
          )
        : [];

      this.hotelSearchForm.patchValue(
        {
          location: criteria.location_id
            ? String(criteria.location_id)
            : criteria.city ?? '',
          checkInDate: criteria.check_in_date ?? '',
          checkOutDate: criteria.check_out_date ?? '',
          traveler: travelerValue,
          roomAndGuest: formatRoomAndGuest(
            criteria.rooms,
            criteria.adults,
            criteria.children,
            criteria.infants
          ),
        },
        { emitEvent: false }
      );
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  /** Loads locations and travelers for search form */
  loadInitialData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    forkJoin({
      locations: this.hotelSearchService.getPopularLocations({ limit: 20 }),
      travelers: this.hotelSearchService.getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      ),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (response) => {
          this.locations.set(response.locations.data);
          this.travelers.set(response.travelers.data);
        },
        error: (err) => {
          this.error.set(this.mapErrorToMessage(err));
        },
      });
  }

  onRetry(): void {
    this.loadInitialData();
  }

  /** Submits search and updates store */
  onSubmit(): void {
    if (this.hotelSearchForm.invalid) {
      this.hotelSearchForm.markAllAsTouched();
      return;
    }

    const formValue = this.hotelSearchForm.getRawValue();
    const { rooms, adults, children, infants } = parseRoomAndGuest(
      formValue.roomAndGuest ?? ''
    );

    const travelerIds = normalizeTravelerIds(formValue.traveler).map((id) =>
      typeof id === 'number' ? id : isNaN(Number(id)) ? id : Number(id)
    );

    this.hotelSearchStore.updateState({
      checkInDate: formValue.checkInDate ?? '',
      checkOutDate: formValue.checkOutDate ?? '',
      locationId: formValue.location ?? undefined,
      city: undefined,
      travelerIds,
      rooms,
      adults,
      children,
      infants,
      page: 1,
    });
  }

  /** Whether traveler field has selection */
  hasTravelerSelection(): boolean {
    const val = this.hotelSearchForm.get('traveler')?.value;
    return normalizeTravelerIds(val).length > 0;
  }

  getSelectedTravelerLabel(): string {
    const val = this.hotelSearchForm.get('traveler')?.value;
    const ids = normalizeTravelerIds(val);
    if (!ids.length) return 'Select Traveler';

    const firstOpt = this.travelerOptions().find(
      (opt) => String(opt.value) === String(ids[0])
    );
    const firstLabel = firstOpt?.label ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getFormattedDate(controlName: string): string {
    const val = this.hotelSearchForm.get(controlName)?.value;
    return formatDateForSearchBar(val);
  }

  getSelectedLocationLabel(): string {
    const locationId = this.hotelSearchForm.get('location')?.value;
    if (!locationId) return 'Select Location';
    const opt = this.locationOptions().find(
      (o) => String(o.value) === String(locationId)
    );
    return opt?.label ?? 'Select Location';
  }

  private mapErrorToMessage(error: { status?: number }): string {
    if (error?.status === 0) {
      return 'Network error. Please check your internet connection.';
    }
    return 'Failed to load data. Please try again.';
  }
}

import {
  Component,
  DestroyRef,
  inject,
  signal,
  computed,
} from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import type { BaseFare } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import {
  SelectInputComponent,
  type SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { ModifyFlightSegmentCardComponent } from './modify-flight-segment-card/modify-flight-segment-card.component';

import {
  getModifyRequestById,
  type ModifyRequestData,
  type TripType,
  type FlightSegmentComparison,
} from '../mock/modify-my-trip.mock';

@Component({
  selector: 'app-modify-my-trip',
  standalone: true,
  imports: [
    TitleCasePipe,
    FormsModule,
    TranslateModule,
    FarsCardDetailsComponent,
    TextareaInputComponent,
    SelectInputComponent,
    CustomBtnComponent,
    BookingSummaryCardComponent,
    BookingPageHeadComponent,
    ModifyFlightSegmentCardComponent,
  ],
  templateUrl: './modify-my-trip.component.html',
  styleUrl: './modify-my-trip.component.css',
})
export class ModifyMyTripComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly data = signal<ModifyRequestData | null>(null);
  /** one_way | round_trip | multi_city - controls layout (multi_city shows old vs updated comparison) */
  readonly tripType = signal<TripType>('multi_city');
  readonly remark = signal<string>('');
  readonly importantOption = signal<string | number>('');
  readonly selectedPassengerIds = signal<(string | number)[]>([]);
  readonly flightDetailsCollapsed = signal(false);
  readonly hotelDetailsCollapsed = signal(false);
  readonly fareComparisonCollapsed = signal(false);

  get selectedPassengerIdsValue(): (string | number)[] {
    return this.selectedPassengerIds();
  }
  set selectedPassengerIdsValue(v: (string | number)[]) {
    this.selectedPassengerIds.set(Array.isArray(v) ? v : []);
  }

  get remarkValue(): string {
    return this.remark();
  }
  set remarkValue(v: string) {
    this.remark.set(v ?? '');
  }

  get importantOptionValue(): string | number {
    return this.importantOption();
  }
  set importantOptionValue(v: string | number) {
    this.importantOption.set(v ?? '');
  }

  readonly passengerOptions = computed<SelectOption[]>(() => {
    const d = this.data();
    return (d?.passengers ?? []).map((p) => ({ value: p.id, label: p.name }));
  });

  readonly importantOptions: SelectOption[] = [
    { value: 'proceed', label: 'Proceed with modification' },
    { value: 'cancel', label: 'Cancel modification' },
    { value: 'contact', label: 'Contact traveler' },
  ];

  readonly hotelCardData = computed(() => {
    const d = this.data()?.hotel;
    if (!d) return null;
    return {
      name: d.name,
      location: d.location,
      image: d.image,
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      policy: d.policy,
      policyStatus: d.policyStatus,
    };
  });

  readonly baseFare = computed<BaseFare>(() => {
    const fs = this.data()?.fareSummary;
    if (!fs) return {};
    const fare: BaseFare = { flight: fs.baseFareFlight };
    if (fs.baseFareRoom > 0) fare['room'] = fs.baseFareRoom;
    return fare;
  });

  /** For multi_city: flight segments with old vs updated. */
  readonly flightSegmentsComparison = computed<FlightSegmentComparison[]>(() => {
    const d = this.data();
    return d?.flightSegmentsComparison ?? [];
  });

  /** For multi_city: previous fare summary (for comparison table). */
  readonly previousFareSummary = computed(() => this.data()?.previousFareSummary ?? null);

  readonly isMultiCity = computed(() => this.tripType() === 'multi_city');

  constructor() {
    const id = this.route.snapshot.queryParamMap.get('trip_id') ?? '';
    const queryType = this.route.snapshot.queryParamMap.get('tripType') as TripType | null;
    const payload = getModifyRequestById(id);
    this.data.set(payload);

    // Query param overrides tripType; otherwise keep initial signal value (e.g. 'multi_city')
    if (queryType === 'one_way' || queryType === 'round_trip' || queryType === 'multi_city') {
      this.tripType.set(queryType);
    }

    if (payload?.passengers.length && this.selectedPassengerIds().length === 0) {
      this.selectedPassengerIds.set(
        payload.passengers.slice(0, 2).map((p) => p.id),
      );
    }
  }

  onBack(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  onSendRequest(): void {
    if (!this.remark().trim()) return;
    if (!this.importantOption()) return;
    if (this.selectedPassengerIds().length === 0) return;
    console.log('Send modification request', {
      tripId: this.data()?.tripId,
      passengers: this.selectedPassengerIds(),
      remark: this.remark(),
      importantOption: this.importantOption(),
    });
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  toggleFlightDetails(): void {
    this.flightDetailsCollapsed.update((c) => !c);
  }

  toggleHotelDetails(): void {
    this.hotelDetailsCollapsed.update((c) => !c);
  }

  onChangeDeparture(): void {
    console.log('Change departure flight');
  }

  onChangeReturn(): void {
    console.log('Change return flight');
  }

  onChangeSegment(index: number): void {
    console.log('Change segment', index);
  }

  toggleFareComparison(): void {
    this.fareComparisonCollapsed.update((c) => !c);
  }

  onChangeHotel(): void {
    console.log('Change hotel');
  }

  formatCurrency(amount: number, currency: string): string {
    const formatted = amount.toLocaleString('en-US');
    return `${currency} ${formatted}`;
  }
}

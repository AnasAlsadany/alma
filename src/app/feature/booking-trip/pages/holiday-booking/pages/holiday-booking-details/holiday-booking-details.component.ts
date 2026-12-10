import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, of, retry } from 'rxjs';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { CancelationHolidayDrawerComponent } from './cancelation-holiday-drawer/cancelation-holiday-drawer.component';
import { ModificationHolidayDrawerComponent } from './modification-holiday-drawer/modification-holiday-drawer.component';
import {
  HolidayBookingStateService,
  HolidayDetailsFacade,
  HolidaySearchStore,
  type HolidayBookingTravelerRef,
  type HolidayCancellationPolicy,
} from '../../services';
import {
  mapFarePreviewToSummary,
  mapPackageHeaderToCard,
  resolveDefaultInsurancePlanId,
  travelerDisplayName,
} from '../../utils/holiday-search.utils';
import {
  type TravelerFormItem,
  HotelTravelersDetailsRequest,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import { HotelSearchService } from '../../../hotel-booking/services/api/hotel-search.service';
import { TravelersService } from '../../../hotel-booking/services/api/travelers.service';

@Component({
  selector: 'app-holiday-booking-details',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    RouterModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    BookingSummaryCardComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    DrawerComponent,
    TravelarDetailsComponent,
    CancelationHolidayDrawerComponent,
    ModificationHolidayDrawerComponent,
  ],
  templateUrl: './holiday-booking-details.component.html',
  styleUrl: './holiday-booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidayBookingDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly location = inject(Location);
  private readonly detailsFacade = inject(HolidayDetailsFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly travelersService = inject(TravelersService);
  private readonly bookingState = inject(BookingStateService);
  private readonly bookingStateService = inject(HolidayBookingStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly openUpdateNameDialog = signal(false);
  readonly openCancellationDrawer = signal(false);
  readonly openModificationDrawer = signal(false);
  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersDetailsLoading = signal(false);
  readonly travelersDetailsError = signal<string | null>(null);
  readonly availableTravelers = signal<Traveler[]>([]);

  readonly tripForm: FormGroup = this.fb.group({
    tripName: [null, [Validators.required]],
  });

  readonly holidayId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly header = this.detailsFacade.header;
  readonly gallery = this.detailsFacade.gallery;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;
  readonly insurancePlans = this.detailsFacade.insurancePlans;
  readonly selectedInsurancePlan = computed(() => {
    const plans = this.insurancePlans();
    const id = this.detailsFacade.selectedInsurancePlanId();
    return plans.find((plan) => plan.id === id) ?? (plans.length ? plans[0] : null);
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const header = this.header();
    return [
      { key: 'HOLIDAY_DETAILS.TRIP_DATE', value: header?.date_range?.from_label || '' },
      { key: 'HOLIDAY_DETAILS.TRIP_ID', value: header?.id ? `#${header.id}` : '' },
      { key: 'HOLIDAY_DETAILS.TRIP_TYPE', value: this.searchStore.bookingFor() },
    ];
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );
  readonly hotelCardData = computed(() =>
    mapPackageHeaderToCard(this.header(), this.gallery()),
  );
  readonly cancellationPolicies = computed(
    () => this.detailsFacade.packageDetails()?.cancellation_policies ?? [],
  );
  readonly modificationPolicies = computed(
    () => this.detailsFacade.packageDetails()?.modification_policies ?? [],
  );
  readonly cancellationFeeSummary = computed(() =>
    this.formatPolicyFeeSummary(this.cancellationPolicies()),
  );
  readonly modificationFeeSummary = computed(() =>
    this.formatPolicyFeeSummary(this.modificationPolicies()),
  );

  ngOnInit(): void {
    const packageId = this.holidayId();
    if (!packageId || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('holidays/list');
      return;
    }

    if (!this.detailsFacade.packageDetails()) {
      this.detailsFacade.loadPackage(packageId);
    } else {
      const insuranceId =
        this.detailsFacade.selectedInsurancePlanId() ??
        resolveDefaultInsurancePlanId(this.detailsFacade.insurancePlans());
      if (insuranceId != null) {
        this.detailsFacade.loadFarePreview(packageId, insuranceId);
      }
    }

    this.tripForm.patchValue({
      tripName: this.header()?.name || this.bookingStateService.getState()?.tripName || '',
    });
    this.loadTravelers();
  }

  goBack(): void {
    this.location.back();
  }

  goToHolidayList(): void {
    this.routingUtil.navigate('holidays/list');
  }

  private formatPolicyFeeSummary(policies: HolidayCancellationPolicy[]): string {
    if (!policies.length) return '-';

    const lowest = [...policies].sort((a, b) => a.fee - b.fee)[0];
    if (lowest.fee_type === 'fixed') {
      return `SAR ${lowest.fee}`;
    }
    return `${lowest.fee}%`;
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.tripForm.valid) {
      this.openUpdateNameDialog.set(false);
    }
  }

  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((items) => items.filter((item) => item.id !== travelerId));
    this.syncSelectedTravelers(this.travelersDetails());
  }

  onTravelersDetailsChange(items: TravelerFormItem[]): void {
    this.travelersDetails.set(items);
    this.syncSelectedTravelers(items);
  }

  onFareAction(): void {
    const header = this.header();
    if (!header) return;
    const state = this.bookingStateService.stateSnapshot({
      packageId: header.id,
      departureDate: this.searchStore.checkInDate() || header.date_range.from,
      checkInDate: this.searchStore.checkInDate() || header.date_range.from,
      checkOutDate: this.searchStore.checkOutDate() || header.date_range.to,
      adults: this.searchStore.effectiveAdults(),
      children: this.searchStore.children(),
      rooms: this.searchStore.rooms(),
      insurancePlanId: this.detailsFacade.selectedInsurancePlanId(),
      tripName: this.tripForm.get('tripName')?.value || header.name,
      travelers: this.toBookingTravelers(this.travelersDetails()),
    });
    this.routingUtil.navigate(`holidays/complete-booking/${header.id}`, { state });
  }

  private loadTravelers(): void {
    this.hotelSearchService
      .getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        const bookable = (response?.data ?? []).filter((traveler) => traveler.has_complete_profile);
        this.availableTravelers.set(
          bookable.map((traveler) => ({
            ...traveler,
            canBook: true,
            type: traveler.type === 'family_member' ? 'family_member' : 'user',
          })),
        );
      });

    this.loadTravelerDetails();
  }

  private loadTravelerDetails(): void {
    const travelerIds = this.searchStore.travelerIds();
    if (!travelerIds?.length) {
      this.travelersDetails.set([]);
      return;
    }

    const payload: HotelTravelersDetailsRequest = {
      traveler_ids: travelerIds.map((id) => ({ type: 'user' as const, id: Number(id) })),
    };

    this.travelersDetailsLoading.set(true);
    this.travelersDetailsError.set(null);

    this.travelersService
      .getTravelersDetails(payload)
      .pipe(
        retry({ count: 2, delay: 1000 }),
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          this.travelersDetailsError.set(error?.message || 'Failed to load travelers');
          this.travelersDetailsLoading.set(false);
          this.travelersDetails.set([]);
          return of(null);
        }),
      )
      .subscribe((response) => {
        this.travelersDetailsLoading.set(false);
        if (response && isTravelerDetailsResponseOk(response) && response.data?.travelers) {
          const selected = mapApiTravelersResponseToFormItems(response);
          this.travelersDetails.set(selected);
          this.syncSelectedTravelers(selected);
          this.travelersDetailsError.set(null);
          return;
        }

        this.travelersDetailsError.set(response?.message || 'No traveler data');
        this.travelersDetails.set([]);
      });
  }

  private syncSelectedTravelers(items: TravelerFormItem[]): void {
    this.searchStore.updateState({
      travelerIds: items.map((item) => item.id),
    });
  }

  private toBookingTravelers(items: TravelerFormItem[]): HolidayBookingTravelerRef[] {
    return items.map((item) => ({
      traveler_type: item.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: item.id,
      name: travelerDisplayName(item),
    }));
  }
}

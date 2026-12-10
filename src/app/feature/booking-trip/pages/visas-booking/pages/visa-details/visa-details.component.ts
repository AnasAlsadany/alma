import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, of, retry } from 'rxjs';

import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';
import { ImportantInfoVisaDetailsComponent } from './components/important-info-visa-details/important-info-visa-details.component';
import { PlanCardComponent, type VisaPlan } from './components/plan-card/plan-card.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  VisaBookingStateService,
  VisaDetailsFacade,
  VisaSearchFacade,
  VisaSearchStore,
  type VisaBookingTravelerRef,
} from '../../services';
import {
  mapFarePreviewToSummary,
  travelerDisplayName,
} from '../../utils/visa-search.utils';
import {
  type TravelerFormItem,
  HotelTravelersDetailsRequest,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import { TravelersService } from '../../../hotel-booking/services/api/travelers.service';

@Component({
  selector: 'app-visa-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    TravelarDetailsComponent,
    ImportantInfoVisaDetailsComponent,
    PlanCardComponent,
  ],
  templateUrl: './visa-details.component.html',
  styleUrl: './visa-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisaDetailsComponent implements OnInit, OnDestroy {
  private readonly translateService = inject(TranslateService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly location = inject(Location);
  private readonly route = inject(ActivatedRoute);
  private readonly detailsFacade = inject(VisaDetailsFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly searchFacade = inject(VisaSearchFacade);
  private readonly bookingStateService = inject(VisaBookingStateService);
  private readonly travelersService = inject(TravelersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersDetailsLoading = signal(false);
  readonly travelersDetailsError = signal<string | null>(null);
  readonly availableTravelers = signal<Traveler[]>([]);
  readonly isExpanded = signal(false);

  readonly destinationId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly destination = this.detailsFacade.destination;
  readonly detailsLoading = this.detailsFacade.detailsLoading;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;
  readonly selectedPlanId = this.detailsFacade.selectedPlanId;
  readonly selectedPlan = this.detailsFacade.selectedPlan;
  readonly plans = this.detailsFacade.plans;

  readonly importantInfoGroups = computed(() => this.detailsFacade.info());
  readonly evisaProcessSteps = computed(() =>
    (this.detailsFacade.process() ?? []).map((step, index) => ({
      number: step.number ?? step.step ?? index + 1,
      title: step.title,
      completed: step.completed ?? true,
    })),
  );

  readonly uiPlans = computed<VisaPlan[]>(() =>
    this.plans().map((plan) => ({
      id: String(plan.id),
      name: plan.name || `Plan ${plan.id}`,
      price: plan.price ?? plan.amount ?? 0,
      applyDate: plan.apply_by_date || plan.apply_date || '',
      useApplyNowLabel: true,
      details: this.normalizePlanDetails(plan.details, plan.description),
    })),
  );

  readonly selectedUiPlan = computed(() => {
    const id = this.selectedPlanId();
    return this.uiPlans().find((plan) => plan.id === String(id)) ?? this.uiPlans()[0];
  });

  readonly otherUiPlans = computed(() =>
    this.uiPlans().filter((plan) => plan.id !== String(this.selectedPlanId())),
  );

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );

  readonly visaHeader = computed(() => {
    const destination = this.destination();
    return {
      visaType: destination?.visa_type || this.searchStore.visaType() || 'E-VISA',
      country: destination?.name || this.searchStore.locationName() || '',
      flagImagePath: destination?.flag_url || '',
      applyDate:
        destination?.apply_by_date ||
        destination?.apply_date ||
        this.selectedPlan()?.apply_by_date ||
        this.selectedPlan()?.apply_date ||
        '',
      isNonRefundable: destination?.is_non_refundable ?? true,
    };
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const departure = this.searchStore.departureDate();
    return [
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_DATE') as string) ||
          'Trip Date',
        value: departure || '',
      },
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_ID') as string) ||
          'Trip ID',
        value: this.destination()?.id ? `#${this.destination()?.id}` : '',
      },
      {
        key:
          (this.translateService.instant('HOTEL_BOOKING.TRIP_TYPE') as string) ||
          'Trip Type',
        value: this.searchStore.bookingFor(),
      },
    ];
  });

  ngOnInit(): void {
    const id = this.destinationId();
    if (!id || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('visas/list');
      return;
    }

    if (!this.detailsFacade.destinationDetails()) {
      this.detailsFacade.loadDestination(id);
    } else {
      const planId = this.detailsFacade.selectedPlanId() ?? this.detailsFacade.plans()[0]?.id;
      if (planId != null) {
        this.detailsFacade.loadFarePreview(planId, id);
      }
    }

    this.loadTravelers();
  }

  ngOnDestroy(): void {
    // Keep facade data for subsequent booking steps; list reset handles search results.
  }

  goBack(): void {
    this.location.back();
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action !== 'continue') return;

    const destination = this.destination();
    const planId = this.selectedPlanId();
    if (!destination || planId == null) return;

    const state = this.bookingStateService.stateSnapshot({
      destinationId: destination.id,
      locationId: destination.location_id,
      visaPlanId: planId,
      departureDate: this.searchStore.departureDate() || '',
      returnDate: this.searchStore.returnDate(),
      visaType: this.searchStore.visaType() || destination.visa_type || undefined,
      entryType: this.searchStore.entryType(),
      tripName: destination.name,
      travelers: this.toBookingTravelers(this.travelersDetails()),
    });

    this.routingUtil.navigate(`visas/complete-booking/${destination.id}`, { state });
  }

  toggleExpand(): void {
    this.isExpanded.update((value) => !value);
  }

  selectPlan(plan: VisaPlan): void {
    const planId = Number(plan.id);
    if (Number.isNaN(planId)) return;
    this.detailsFacade.selectPlan(planId, this.destinationId());
  }

  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((items) => items.filter((item) => item.id !== travelerId));
    this.syncSelectedTravelers(this.travelersDetails());
  }

  onTravelersDetailsChange(items: TravelerFormItem[]): void {
    this.travelersDetails.set(items);
    this.syncSelectedTravelers(items);
  }

  private loadTravelers(): void {
    if (!this.searchFacade.travelers().length) {
      this.searchFacade.loadTravelers(this.searchStore.bookingFor());
    }

    const bookable = this.searchFacade.bookableTravelers();
    this.availableTravelers.set(
      bookable.map((traveler) => ({
        ...traveler,
        canBook: true,
        type: traveler.type === 'family_member' ? 'family_member' : 'user',
      })),
    );

    this.loadTravelerDetails();
  }

  private loadTravelerDetails(): void {
    const travelers = this.searchStore.travelers();
    if (!travelers.length) {
      this.travelersDetails.set([]);
      return;
    }

    const payload: HotelTravelersDetailsRequest = {
      traveler_ids: travelers.map((traveler) => ({
        type: traveler.traveler_type === 'family_member' ? 'family_member' : 'user',
        id: traveler.traveler_id,
      })),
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
    const travelers = items.map((item) => ({
      traveler_type:
        item.type === 'family_member'
          ? ('family_member' as const)
          : ('user' as const),
      traveler_id: item.id,
    }));

    this.searchStore.updateState({ travelers });

    const planId = this.selectedPlanId();
    if (planId != null && travelers.length) {
      this.detailsFacade.loadFarePreview(planId, this.destinationId());
    }
  }

  private toBookingTravelers(items: TravelerFormItem[]): VisaBookingTravelerRef[] {
    return items.map((item) => ({
      traveler_type: item.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: item.id,
      name: travelerDisplayName(item),
    }));
  }

  private normalizePlanDetails(
    details: string[] | string | null | undefined,
    description?: string,
  ): string[] {
    if (Array.isArray(details)) {
      return details
        .map((item) => String(item).trim())
        .filter((item) => !!item);
    }
    if (typeof details === 'string' && details.trim()) {
      return details
        .split(/\n|•|;/)
        .map((item) => item.trim())
        .filter((item) => !!item);
    }
    if (description?.trim()) {
      return [description.trim()];
    }
    return [];
  }
}

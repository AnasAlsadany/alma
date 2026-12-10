import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, retry } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';
import {
  InsuranceBookingStateService,
  InsuranceDetailsFacade,
  InsuranceSearchStore,
} from '../../services';
import {
  formatDateForDisplay,
  mapFarePreviewToSummary,
  mapInsuranceBookingFor,
  mapPlanInsuranceToFareSummary,
  resolvePlanBenefits,
} from '../../utils/insurance-search.utils';
import { RoutingUtil } from '../../../../utils/routing.util';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { HotelSearchService } from '../../../hotel-booking/services/api/hotel-search.service';
import { TravelersService } from '../../../hotel-booking/services/api/travelers.service';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  type TravelerFormItem,
  HotelTravelersDetailsRequest,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import type { InsuranceTravelerRef } from '../../services/models/insurance-search.models';

@Component({
  selector: 'app-insurance-details',
  standalone: true,
  imports: [
    TranslateModule,
    FareSummaryComponent,
    TravelarDetailsComponent,
  ],
  templateUrl: './insurance-details.component.html',
  styleUrl: './insurance-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsuranceDetailsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly detailsFacade = inject(InsuranceDetailsFacade);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly bookingStateService = inject(InsuranceBookingStateService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly travelersService = inject(TravelersService);
  private readonly bookingState = inject(BookingStateService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly expandedBenefitIndices = signal<Set<number>>(new Set([0, 1]));
  readonly planDetails = this.detailsFacade.planDetails;
  readonly detailsLoading = this.detailsFacade.detailsLoading;
  readonly detailsError = this.detailsFacade.detailsError;
  readonly fareLoading = this.detailsFacade.fareLoading;

  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersDetailsLoading = signal(false);
  readonly travelersDetailsError = signal<string | null>(null);
  readonly availableTravelers = signal<Traveler[]>([]);

  readonly planSummary = computed(() => {
    const details = this.planDetails();
    const insurance = details?.insurance;
    const provider = insurance?.provider;
    const summary = details?.summary;
    const isInPolicy = details?.policy?.is_in_policy ?? details?.policy?.in_policy;

    return {
      insurerName: provider?.name ?? '',
      planName: insurance?.name ?? '',
      logo: provider?.logo_url ?? null,
      isRefundable: insurance?.is_refundable,
      refundableLabel: insurance?.refundable_label,
      isInPolicy,
      policyLabel: details?.policy?.policy_label,
      startDate: formatDateForDisplay(
        this.searchStore.startDate() ?? summary?.start_date,
      ),
      endDate: formatDateForDisplay(this.searchStore.endDate() ?? summary?.end_date),
      destinationLabel: summary?.destination?.label ?? summary?.destination?.name ?? '',
    };
  });

  readonly planBenefits = computed(() => resolvePlanBenefits(this.planDetails()));

  readonly fareSummary = computed(() => {
    const fare = this.detailsFacade.farePreview();
    const adults = this.searchStore.travelerCount() || this.planDetails()?.summary.travelers_count;
    if (fare) {
      return mapFarePreviewToSummary(fare, adults);
    }
    return mapPlanInsuranceToFareSummary(this.planDetails(), adults);
  });

  ngOnInit(): void {
    const planId = Number(this.id());
    if (!planId || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('insurances/list');
      return;
    }
    this.detailsFacade.loadPlan(planId);
    this.loadTravelers();
  }

  toggleBenefit(index: number): void {
    this.expandedBenefitIndices.update((set) => {
      const next = new Set(set);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  isBenefitExpanded(index: number): boolean {
    return this.expandedBenefitIndices().has(index);
  }

  goBack(): void {
    this.router.navigate(['../../list'], { relativeTo: this.route });
  }

  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((items) => items.filter((item) => item.id !== travelerId));
    this.syncSelectedTravelers(this.travelersDetails());
  }

  onTravelersDetailsChange(items: TravelerFormItem[]): void {
    this.travelersDetails.set(items);
    this.syncSelectedTravelers(items);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    const planId = this.id();
    if (!planId || action !== 'continue') return;

    const destinationId = this.searchStore.destinationId();
    if (!destinationId) return;

    const travelers = this.toBookingTravelers(this.travelersDetails());
    if (travelers.length) {
      this.searchStore.updateState({ travelers });
    }

    const bookingFor = mapInsuranceBookingFor(this.bookingState.bookingType());
    this.searchStore.updateState({ bookingFor });

    const state = this.bookingStateService.stateSnapshot({
      planId: Number(planId),
      destinationId,
      startDate: this.searchStore.startDate() || '',
      endDate: this.searchStore.endDate() || '',
      bookingFor,
      tripName: this.detailsFacade.insurance()?.name,
      travelers: travelers.map((traveler) => ({
        ...traveler,
        name: this.travelerDisplayName(
          this.travelersDetails().find((item) => item.id === traveler.traveler_id),
        ),
      })),
    });

    this.routingUtil.navigate(`insurances/complete-booking/${planId}`, { state });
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
        const bookable = (response?.data ?? []).filter(
          (traveler) => traveler.has_complete_profile,
        );
        this.availableTravelers.set(
          bookable.map((traveler) => ({
            ...traveler,
            canBook: true,
            type: traveler.type === 'family_member' ? 'family_member' : 'user',
            displayName: traveler.displayName || `${traveler.name} (${traveler.email})`,
          })),
        );
      });

    this.loadTravelerDetails();
  }

  private loadTravelerDetails(): void {
    const selected = this.searchStore.travelers();
    if (!selected.length) {
      this.travelersDetails.set([]);
      return;
    }

    const payload: HotelTravelersDetailsRequest = {
      traveler_ids: selected.map((traveler) => ({
        type: traveler.traveler_type === 'family_member' ? 'family_member' : 'user',
        id: Number(traveler.traveler_id),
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
          this.travelersDetailsLoading.set(false);
          this.travelersDetailsError.set(
            error?.message ||
              this.translate.instant('HOTEL_BOOKING.ERROR_LOAD_TRAVELERS') ||
              'Failed to load travelers',
          );
          this.travelersDetails.set([]);
          return of(null);
        }),
      )
      .subscribe((response) => {
        this.travelersDetailsLoading.set(false);

        if (response && isTravelerDetailsResponseOk(response) && response.data?.travelers) {
          const mapped = mapApiTravelersResponseToFormItems(response);
          this.travelersDetails.set(mapped);
          this.syncSelectedTravelers(mapped);
          this.travelersDetailsError.set(null);
          return;
        }

        this.travelersDetailsError.set(response?.message || 'No traveler data');
        this.travelersDetails.set([]);
      });
  }

  private syncSelectedTravelers(items: TravelerFormItem[]): void {
    this.searchStore.updateState({
      travelers: this.toBookingTravelers(items),
    });
  }

  private toBookingTravelers(items: TravelerFormItem[]): InsuranceTravelerRef[] {
    return items.map((item) => ({
      traveler_type: item.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: item.id,
    }));
  }

  private travelerDisplayName(item?: TravelerFormItem): string | undefined {
    if (!item) return undefined;
    return (
      [item.first_name, item.middle_name, item.last_name].filter(Boolean).join(' ').trim() ||
      item.email
    );
  }
}

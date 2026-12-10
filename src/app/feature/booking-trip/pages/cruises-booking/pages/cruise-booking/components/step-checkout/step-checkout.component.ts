import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, finalize, of, retry } from 'rxjs';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';
import { DrawerComponent } from 'booking-trip-shared/ui/drawer/drawer.component';
import { CancellationCruiseDrawerComponent } from './components/cancellation-cruise-drawer/cancellation-cruise-drawer.component';
import {
  buildCruiseCheckoutRequest, CruiseCheckoutService, CruiseSearchFacade, CruiseSearchService, CruiseSearchStore,
  resolveCruiseTravelerId, mapCruiseTravelersResponseToFormItems,
  type CruiseCheckoutContext, type CruiseCheckoutInsurancePlan, type CruiseTravelerIdItem,
} from '../../../../services';
import type { Traveler } from '../../../../../hotel-booking/services/models/hotel-search.models';
import type { TravelerFormItem } from '../../../../../hotel-booking/services/models/hotel-travelers-details.model';

interface CancellationPolicyRow {
  title: string;
  value: string;
  isDrawerTrigger?: boolean;
}

const FALLBACK_POLICIES: readonly string[] = [
  'Some cruise lines may require visa(s) depending on the itinerary and ports of call.',
  "A valid passport with a minimum of 6 months' validity is required for all international cruise travel.",
  'For bookings made within 30 days of departure, full payment is required at the time of reservation.',
];

const FALLBACK_CANCELLATION_POLICIES: readonly CancellationPolicyRow[] = [
  {
    title: 'FLIGHT_BOOKING.CANCELLATION_FEE',
    value: 'From 15% Charge',
    isDrawerTrigger: true,
  },
  { title: 'FLIGHT_BOOKING.CHANGE_FEE', value: '20% Charge' },
];

@Component({
  selector: 'app-step-checkout',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    TravelarDetailsComponent,
    DrawerComponent,
    CancellationCruiseDrawerComponent,
  ],
  templateUrl: './step-checkout.component.html',
  styleUrl: './step-checkout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepCheckoutComponent implements OnInit {
  readonly bookingService = inject(CruiseBookingService);
  private readonly checkoutService = inject(CruiseCheckoutService);
  private readonly searchService = inject(CruiseSearchService);
  private readonly searchFacade = inject(CruiseSearchFacade);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly openCancellationDrawer = signal(false);
  readonly checkoutLoading = signal(false);
  readonly checkoutError = signal<string | null>(null);
  readonly checkoutContext = computed(() => this.bookingService.checkoutContext());

  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersDetailsLoading = signal(false);
  readonly travelersDetailsError = signal<string | null>(null);

  readonly travelers = computed<Traveler[]>(() =>
    this.searchFacade.bookableTravelers().map((t) => ({
      id: t.id,
      name: t.name,
      email: t.email,
      has_complete_profile: t.has_complete_profile,
      canBook: t.canBook,
      requiresProfileCompletion: t.requiresProfileCompletion,
      displayName: t.displayName,
      profileCompletionUrl: t.profileCompletionUrl,
    })),
  );

  readonly policies = signal<string[]>([...FALLBACK_POLICIES]);
  readonly cancellationPolicies = signal<CancellationPolicyRow[]>([
    ...FALLBACK_CANCELLATION_POLICIES,
  ]);

  readonly selectedInsurancePlanId = signal<number | null>(null);
  readonly insuranceSelected = signal(true);

  readonly insurancePlans = computed<CruiseCheckoutInsurancePlan[]>(
    () => this.checkoutContext()?.insurance?.plans ?? [],
  );

  readonly selectedInsurancePlan = computed(() => {
    const plans = this.insurancePlans();
    if (!plans.length) return null;
    const selectedId = this.selectedInsurancePlanId();
    return plans.find((p) => p.id === selectedId) ?? plans[0];
  });

  readonly insuranceCoverageLines = computed(() => {
    const details = this.selectedInsurancePlan()?.coverage_details?.trim();
    if (!details) return [];
    return details
      .split(',')
      .map((line) => line.trim())
      .filter(Boolean);
  });

  readonly insurancePriceDisplay = computed(() => {
    const plan = this.selectedInsurancePlan();
    if (!plan) return 'SAR 102';
    return `${plan.currency} ${plan.price_per_person}`;
  });

  readonly hasApiInsurance = computed(() => this.insurancePlans().length > 0);

  readonly drawerTripName = computed(
    () => this.checkoutContext()?.trip_summary?.name ?? '7 Nights Eastern Caribbean',
  );

  readonly cancellationPolicyText = this.bookingService.checkoutCancellationPolicy;
  readonly modificationPolicyText = this.bookingService.checkoutModificationPolicy;

  private readonly itineraryId = computed(() => {
    const raw = this.route.parent?.snapshot.paramMap.get('id');
    return Number(raw) || 0;
  });

  constructor() {
    effect(() => {
      const context = this.bookingService.checkoutContext();
      if (!context) return;
      this.applyCheckoutInsurance(context);
      this.applyCheckoutPolicies(context);
    });
  }

  ngOnInit(): void {
    this.bookingService.setStep(4);
    if (!this.searchFacade.travelersLoaded()) {
      this.searchFacade.loadTravelers();
    }
    this.loadCheckoutContext();
    this.loadTravelerDetails();
  }

  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((list) => list.filter((t) => t.id !== travelerId));
  }

  selectInsurancePlan(planId: number): void {
    this.selectedInsurancePlanId.set(planId);
    this.bookingService.selectedInsurancePlanId.set(planId);
    const plan = this.insurancePlans().find((p) => p.id === planId);
    if (!plan) return;
    if (plan.is_mandatory) {
      this.insuranceSelected.set(true);
    }
    if (this.checkoutContext()?.fare_summary) {
      return;
    }
    this.updateInsuranceService(this.insuranceSelected(), plan.price_per_person);
  }

  toggleInsurance(): void {
    const plan = this.selectedInsurancePlan();
    if (plan?.is_mandatory) return;
    const nextSelected = !this.insuranceSelected();
    this.insuranceSelected.set(nextSelected);
    if (this.checkoutContext()?.fare_summary) {
      return;
    }
    this.updateInsuranceService(
      nextSelected && !!plan,
      plan?.price_per_person ?? 0,
    );
  }

  private updateInsuranceService(include: boolean, amount: number): void {
    this.bookingService.otherServices.update((services) => {
      const withoutInsurance = services.filter(
        (s) => s.name !== 'Insurance' && s.name !== 'CRUISE_BOOKING.INSURANCE',
      );
      if (!include) {
        return withoutInsurance;
      }
      return [
        ...withoutInsurance,
        { name: 'CRUISE_BOOKING.INSURANCE', amount },
      ];
    });
  }

  private loadCheckoutContext(): void {
    const cached = this.bookingService.checkoutContext();
    const hasCancellationPolicy = !!cached?.policies?.cancellation_policy?.trim();
    if (cached && hasCancellationPolicy) {
      this.applyCheckoutInsurance(cached);
      this.applyCheckoutPolicies(cached);
      return;
    }
    if (cached) {
      this.applyCheckoutInsurance(cached);
      this.applyCheckoutPolicies(cached);
    }

    const itineraryId = this.itineraryId();
    if (!itineraryId) {
      return;
    }

    this.checkoutLoading.set(true);
    this.checkoutError.set(null);

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());

    this.checkoutService
      .getCheckoutContext(
        buildCruiseCheckoutRequest({
          itinerary_id: itineraryId,
          room_id: this.bookingService.selectedRoomProductId(),
          stateroom_id: this.bookingService.selectedStateroomId(),
          stateroom_number: this.bookingService.selectedStateroomNumber(),
          insurance_plan_id:
            this.bookingService.selectedInsurancePlanId() ??
            this.selectedInsurancePlanId(),
          traveler_id: travelerId,
        }),
      )
      .pipe(
        retry({ count: 2, delay: 1000 }),
        finalize(() => this.checkoutLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
        catchError((err: { message?: string }) => {
          this.checkoutError.set(
            err?.message ?? this.translate.instant('ERROR.LOAD_FAILED'),
          );
          return of(null);
        }),
      )
      .subscribe((context) => {
        if (!context) return;
        this.bookingService.setCheckoutContext(context);
        this.applyCheckoutInsurance(context);
        this.applyCheckoutPolicies(context);
      });
  }

  private applyCheckoutInsurance(context: CruiseCheckoutContext): void {
    const { plans, default_plan_id } = context.insurance;
    if (!plans.length) return;

    const defaultPlan =
      plans.find((p) => p.id === default_plan_id) ??
      plans.find((p) => p.is_default) ??
      plans[0];

    this.selectedInsurancePlanId.set(defaultPlan.id);
    this.bookingService.selectedInsurancePlanId.set(defaultPlan.id);
    this.insuranceSelected.set(true);

    if (context.fare_summary) {
      return;
    }

    this.updateInsuranceService(true, defaultPlan.price_per_person);
  }

  private applyCheckoutPolicies(context: CruiseCheckoutContext): void {
    const apiPolicies = context.policies;
    if (apiPolicies.general.length) {
      this.policies.set([...apiPolicies.general]);
    }

    const cancellationPolicyText = apiPolicies.cancellation_policy?.trim() ?? '';

    const rows: CancellationPolicyRow[] = [];
    if (apiPolicies.cancellation?.detail || cancellationPolicyText) {
      const rowSummary =
        apiPolicies.cancellation?.detail?.trim() ||
        cancellationPolicyText?.split(/(?<=[.!?])\s+/)[0]?.trim() ||
        '';
      if (rowSummary) {
        rows.push({
          title: apiPolicies.cancellation?.label || 'FLIGHT_BOOKING.CANCELLATION_FEE',
          value: rowSummary,
          isDrawerTrigger: true,
        });
      }
    }
    if (apiPolicies.modification?.detail) {
      rows.push({
        title: apiPolicies.modification.label || 'FLIGHT_BOOKING.CHANGE_FEE',
        value: apiPolicies.modification.detail,
      });
    }
    if (rows.length) {
      this.cancellationPolicies.set(rows);
    }
  }

  private loadTravelerDetails(): void {
    const travelerIds = this.searchStore.travelerIds();
    if (!travelerIds?.length) {
      this.travelersDetails.set([]);
      return;
    }

    const payload = {
      traveler_ids: travelerIds.map(
        (id): CruiseTravelerIdItem => ({ type: 'user' as const, id: Number(id) }),
      ),
    };

    this.travelersDetailsLoading.set(true);
    this.travelersDetailsError.set(null);

    this.searchService
      .getTravelerDetails(payload)
      .pipe(
        retry({ count: 2, delay: 1000 }),
        finalize(() => this.travelersDetailsLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
        catchError((err: { message?: string }) => {
          this.travelersDetailsError.set(
            err?.message ?? this.translate.instant('HOTEL_BOOKING.ERROR_LOAD_TRAVELERS'),
          );
          this.travelersDetails.set([]);
          return of(null);
        }),
      )
      .subscribe((res) => {
        if (res?.success && res.data?.travelers) {
          this.travelersDetails.set(
            mapCruiseTravelersResponseToFormItems(res) as TravelerFormItem[],
          );
          this.travelersDetailsError.set(null);
        } else if (res) {
          this.travelersDetailsError.set(
            res.message ?? this.translate.instant('HOTEL_BOOKING.ERROR_LOAD_TRAVELERS'),
          );
          this.travelersDetails.set([]);
        }
      });
  }
}

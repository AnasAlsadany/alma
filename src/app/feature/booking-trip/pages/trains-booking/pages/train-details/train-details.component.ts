import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { BookingDetail, BookingPageHeadComponent } from '../../../../../../shared/components/booking-page-head/booking-page-head.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'shared/components/inputs';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { AddPreferencesDialogComponent } from '../../../../shared/business/step-trip-details-shared/add-preferences-dialog/add-preferences-dialog.component';
import { DrawerComponent } from '../../../../shared/ui/drawer/drawer.component';
import { TrainDetailsDrawerComponent } from '../train-details-drawer/train-details-drawer.component';
import { TrainDepartureInfoComponent } from './components/train-departure-info/train-departure-info.component';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';

import { RoutingUtil } from '../../../../utils/routing.util';
import { TrainBookingFacade } from '../../services/state/train-booking.facade';
import { TrainsSearchState } from '../../services/state/trains-search.state';
import { TrainOptionsFacade } from '../../services/state/train-options.facade';
import { TrainTravelerReference } from '../../services/models/train.model';
import {
  mapApiTravelerToFormItem,
  TravelerFormItem,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import { toTrainDepartureCardVm } from '../../utils/mappers/train-departure.mapper';
import {
  trainTravelerDataToDetailsItem,
  trainTravelerDataToHotelTraveler,
} from '../../utils/mappers/train-travelers-hotel-map.mapper';
import { resolveTrainBookingTravelerIds } from '../../utils/helpers/train-format.util';
import {
  TRAIN_TRIP_INSURANCE_DEFAULT_TOTAL,
  TRAIN_TRIP_INSURANCE_PROVIDER_ID,
} from '../../constants/train-booking-ui.constants';
import {
  trainDepartureSectionHeading,
  TrainDepartureSectionHeading,
} from '../../utils/helpers/train-departure-section-heading.util';

@Component({
  selector: 'app-train-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    BookingPageHeadComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    AddPreferencesDialogComponent,
    DrawerComponent,
    TrainDetailsDrawerComponent,
    TrainDepartureInfoComponent,
    TravelarDetailsComponent,
  ],
  templateUrl: './train-details.component.html',
  styleUrl: './train-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainDetailsComponent implements OnInit {
  readonly trainBookingFacade = inject(TrainBookingFacade);
  readonly trainsSearchState = inject(TrainsSearchState);
  readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);

  /** Shown under cancellation / change rows until API-driven policy copy is wired. */
  readonly cancellationFeeDetail = '15% Charge';
  readonly changeFeeDetail = '20% Charge';

  readonly openUpdateNameDialog = signal(false);
  readonly openPreferencesDialog = signal(false);

  readonly policiesDrawerVisible = signal(false);
  readonly policiesDrawerOpenTab = signal<string | null>(null);

  readonly insuranceDisplayAmount = computed(() => {
    const draft = this.trainBookingFacade.bookingDraft();
    return draft.insurance_amount ?? TRAIN_TRIP_INSURANCE_DEFAULT_TOTAL;
  });

  readonly travelersDetails = signal<TravelerFormItem[]>([]);

  readonly departureCards = computed(() => {
    const legs = this.trainBookingFacade.flattenedSegments();
    const n = legs.length;
    if (!n) {
      return [];
    }
    const policy = this.trainBookingFacade.selectedTripDetails()?.policy;
    return legs.map((leg, i) => toTrainDepartureCardVm(leg, i, n, policy));
  });

  readonly tripNameDisplay = computed(() => {
    const name = this.trainBookingFacade.bookingDraft().trip_name?.trim();
    return name ? name : this.translate.instant('TRAIN_BOOKING.TRIP_DETAILS');
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const rows: BookingDetail[] = [];
    const c = this.trainsSearchState.criteria();
    const trip = this.trainBookingFacade.selectedTripDetails();
    if (c?.from_city_id != null) {
      rows.push({
        key: 'HOME_SEARCH.FROM',
        value: this.trainOptionsFacade.getCityNameById(c.from_city_id),
      });
    }
    if (c?.to_city_id != null) {
      rows.push({
        key: 'HOME_SEARCH.TO',
        value: this.trainOptionsFacade.getCityNameById(c.to_city_id),
      });
    }
    if (c?.departure_date) {
      rows.push({
        key: 'HOME_SEARCH.DEPARTURE',
        value: c.departure_date,
      });
    }
    if (c?.return_date) {
      rows.push({
        key: 'HOME_SEARCH.RETURN',
        value: c.return_date,
      });
    }
    if (trip?.class) {
      rows.push({
        key: 'FLIGHT_BOOKING.CLASS',
        value: trip.class,
      });
    }
    return rows;
  });

  readonly availableTravelers = computed(() => {
    const list = this.trainOptionsFacade.travelersList() ?? [];
    return list.map(trainTravelerDataToHotelTraveler);
  });

  readonly travelersLoading = computed(
    () => this.trainOptionsFacade.travelersList() === null && this.trainOptionsFacade.isLoading()
  );

  readonly travelersError = computed(() => {
    const list = this.trainOptionsFacade.travelersList();
    if (list !== null) {
      return null;
    }
    return this.trainOptionsFacade.error();
  });

  readonly shouldShowInsuranceDisclaimer = computed(() => {
    const t = this.trainsSearchState.criteria()?.search_type ?? 'one_way';
    return t !== 'one_way';
  });

  readonly detailsLoading = this.trainBookingFacade.tripDetailsLoading;
  readonly detailsError = this.trainBookingFacade.tripDetailsError;

  readonly tripCurrency = computed(
    () => this.trainBookingFacade.selectedTripDetails()?.currency ?? 'SAR'
  );

  readonly tripForm: FormGroup = this.fb.group({
    tripName: ['', [Validators.required]],
  });

  constructor() {
    effect(() => {
      const list = this.trainOptionsFacade.travelersList();
      const criteria = this.trainsSearchState.criteria();
      const draft = this.trainBookingFacade.bookingDraft();
      if (list === null) {
        return;
      }
      const ids = resolveTrainBookingTravelerIds(criteria, draft);
      const items: TravelerFormItem[] = [];
      for (const id of ids) {
        const row = list.find((x) => x.id === id);
        if (row) {
          items.push(mapApiTravelerToFormItem(trainTravelerDataToDetailsItem(row)));
        }
      }
      this.travelersDetails.set(items);

      const refs: TrainTravelerReference[] = items.map((t) => ({
        traveler_type: t.type === 'family_member' ? 'family_member' : 'user',
        traveler_id: t.id,
      }));
      const prevIds = (draft.travelers ?? []).map((t) => t.traveler_id);
      const nextIds = refs.map((r) => r.traveler_id);
      const same =
        prevIds.length === nextIds.length &&
        prevIds.every((id, i) => id === nextIds[i]);
      if (!same) {
        this.trainBookingFacade.updateDraft({
          ...draft,
          travelers: refs,
        });
      }
    });

    effect(() => {
      const d = this.trainBookingFacade.bookingDraft();
      const amount = TRAIN_TRIP_INSURANCE_DEFAULT_TOTAL;
      const needsInsurance =
        !d.insurance_opt_in ||
        !d.insurance?.length ||
        (d.insurance_amount ?? 0) <= 0;
      if (needsInsurance) {
        this.trainBookingFacade.updateDraft({
          ...d,
          insurance_opt_in: true,
          insurance_amount: amount,
          insurance: [{ insurance_provider_id: TRAIN_TRIP_INSURANCE_PROVIDER_ID }],
        });
      }
    });
  }

  ngOnInit(): void {
    this.trainBookingFacade.setCurrentStep(1);
    this.trainOptionsFacade.loadOptions();
    this.trainOptionsFacade.ensureTravelersLoaded();

    const draft = this.trainBookingFacade.bookingDraft();
    this.tripForm.patchValue({
      tripName: draft.trip_name ?? '',
    });
  }

  openUpdateName(): void {
    const draft = this.trainBookingFacade.bookingDraft();
    this.tripForm.patchValue({ tripName: draft.trip_name ?? '' });
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (!this.tripForm.valid) {
      return;
    }
    const name = String(this.tripForm.getRawValue().tripName ?? '').trim();
    const draft = this.trainBookingFacade.bookingDraft();
    this.trainBookingFacade.updateDraft({
      ...draft,
      trip_name: name || undefined,
    });
    this.openUpdateNameDialog.set(false);
  }

  onTravelersDetailsChange(items: TravelerFormItem[]): void {
    this.travelersDetails.set(items);
    this.persistTravelers(items);
  }

  goBack(): void {
    this.routingUtil.navigate('trains/list');
  }

  onActionClick(): void {
    this.location.back();
  }

  goToSeats(): void {
    this.trainBookingFacade.setCurrentStep(2);
    void this.router.navigate(['../seats'], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
    });
  }

  /**
   * Section title above each departure card: one-way, outbound/return for round-trip,
   * or numbered destinations for multi-city.
   */
  departureCardHeading(cardIndex: number): TrainDepartureSectionHeading {
    return trainDepartureSectionHeading(
      cardIndex,
      this.trainsSearchState.criteria()?.search_type,
      this.departureCards().length,
    );
  }

  openPoliciesDrawer(tab: string): void {
    this.policiesDrawerOpenTab.set(tab);
    this.policiesDrawerVisible.set(true);
  }

  onPolicyRowKeydown(event: KeyboardEvent, tab: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openPoliciesDrawer(tab);
    }
  }

  private persistTravelers(items: TravelerFormItem[]): void {
    const refs: TrainTravelerReference[] = items.map((t) => ({
      traveler_type: t.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: t.id,
    }));
    const draft = this.trainBookingFacade.bookingDraft();
    this.trainBookingFacade.updateDraft({
      ...draft,
      travelers: refs,
    });
  }
}

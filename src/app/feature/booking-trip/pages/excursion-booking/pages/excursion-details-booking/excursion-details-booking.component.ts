import { Component, signal, inject, OnInit, DestroyRef, computed } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { catchError, of, retry } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { ExcursionBookingService } from '../../services/excursion-booking.service';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { ExcursionSearchFacade } from '../../state/excursion-search.facade';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { isExcursionType } from '../../data-access/models/excursion-type';
import type { ExcursionType } from '../../data-access/models/excursion-type';
import { toUiExcursionType } from '../../utils/excursion-search.util';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';
import { TravelersService } from '../../../hotel-booking/services/api/travelers.service';
import { HotelSearchService } from '../../../hotel-booking/services/api/hotel-search.service';
import { HotelSearchStore } from '../../../hotel-booking/services/state/hotel-search.store';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  type TravelerFormItem,
  HotelTravelersDetailsRequest,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';

@Component({
  selector: 'app-excursion-details-booking',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    DrawerComponent,
    TravelarDetailsComponent,
  ],
  templateUrl: './excursion-details-booking.component.html',
  styleUrl: './excursion-details-booking.component.css',
})
export class ExcursionDetailsBookingComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly travelersService = inject(TravelersService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly bookingState = inject(BookingStateService);
  readonly bookingService = inject(ExcursionBookingService);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly searchFacade = inject(ExcursionSearchFacade);

  readonly travelers = signal<Traveler[]>([]);
  readonly travelersDetails = signal<TravelerFormItem[]>([]);
  readonly travelersDetailsLoading = signal<boolean>(false);
  readonly travelersDetailsError = signal<string | null>(null);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly isMovie = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('type') === 'movie')),
    { initialValue: false }
  );

  readonly isAllActivity = toSignal(
    this.route.queryParamMap.pipe(
      map((q) => (q.get('type') ?? 'all-activity') === 'all-activity')
    ),
    { initialValue: true }
  );

  readonly openUpdateNameDialog = signal(false);
  readonly openCancellationDrawer = signal(false);

  readonly tripForm: FormGroup = this.fb.group({
    tripName: [null, [Validators.required]],
  });

  readonly bookingDetails = this.bookingService.bookingDetails;
  readonly baseFare = this.bookingService.baseFare;
  readonly baseFareParams = this.bookingService.baseFareParams;
  readonly otherServices = this.bookingService.otherServices;
  readonly discounts = this.bookingService.discounts;
  readonly totalCost = this.bookingService.totalCost;
  readonly currency = this.bookingService.currency;
  readonly fareLoading = this.bookingStore.movieFareLoading;
  readonly excursionSummary = this.bookingService.reviewExcursionData;
  readonly displayTags = computed(() =>
    (this.excursionSummary().tags ?? [])
      .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
      .filter((tag) => Boolean(tag) && tag !== '[object Object]'),
  );

  ngOnInit(): void {
    this.bookingService.setStep(1);
    this.restoreFromRoute();
    if (this.isMovie()) {
      // Empty until seats are picked on the next step, then re-priced on return.
      this.bookingStore.loadMovieFarePreview();
    } else {
      this.bookingStore.loadFarePreview();
    }
    this.loadTravelerDisplayName();
    this.loadTravelerDetails();
  }

  goBack(): void {
    const excId = this.id();
    if (excId) {
      this.router.navigate(['../', 'details', excId], {
        relativeTo: this.route,
      });
    } else {
      this.navigateToExcursionList();
    }
  }

  /** Same behavior as hotel Change Fare → back to list results. */
  onChangeFare(): void {
    this.navigateToExcursionList();
  }

  /** Same behavior as hotel Change Hotel → list. */
  onChangePlace(event?: Event): void {
    event?.preventDefault();
    this.navigateToExcursionList();
  }

  /** Same behavior as hotel Change Room → current item details to reselect package. */
  onChangePackage(event?: Event): void {
    event?.preventDefault();
    const activityId = this.id();
    if (!activityId) {
      this.navigateToExcursionList();
      return;
    }
    const type = this.resolveUiType();
    this.routingUtil.navigate(`excursions/details/${activityId}`, {
      queryParams: { type },
    });
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.tripForm.valid) {
      this.bookingStore.updateContext({
        tripName: this.tripForm.get('tripName')?.value,
      });
      this.openUpdateNameDialog.set(false);
    }
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    const excId = this.id();
    if (!excId) return;
    if (action === 'continue') {
      if (this.isMovie()) {
        this.routingUtil.navigate(`excursions/details-booking/${excId}/seat-meal`, {
          queryParams: { type: 'movie' },
        });
      } else {
        const type = this.resolveUiType();
        this.routingUtil.navigate(`excursions/complete-booking/${excId}`, {
          queryParams: type && type !== 'all-activity' ? { type } : { type: 'all-activity' },
        });
      }
    }
  }

  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((list) =>
      list.filter((t) => t.id !== travelerId),
    );
  }

  private navigateToExcursionList(): void {
    const type = this.resolveUiType();
    const path = type === 'all-activity' ? 'excursions/list' : `excursions/list/${type}`;
    this.routingUtil.navigate(path);
  }

  private resolveUiType(): ExcursionType {
    const fromQuery = this.route.snapshot.queryParamMap.get('type');
    if (isExcursionType(fromQuery)) {
      return fromQuery;
    }
    return toUiExcursionType(this.bookingStore.context()?.excursionType);
  }

  private restoreFromRoute(): void {
    const id = Number(this.id());
    if (!id) {
      return;
    }
    const type = this.route.snapshot.queryParamMap.get('type');
    this.bookingStore.hydrateForActivity(
      id,
      isExcursionType(type) ? type : undefined,
    );
    if (!this.bookingStore.details()) {
      this.bookingStore.loadDetails();
    }
  }

  private loadTravelerDisplayName(): void {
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
        if (response?.data && Array.isArray(response.data)) {
          this.travelers.set(response.data);
        }
      });
  }

  /**
   * Excursion (esp. all-activity) keeps selected travelers on booking context /
   * search criteria. Hotel store IDs are only a fallback.
   */
  private resolveSelectedTravelerIds(): number[] {
    const normalize = (ids: Array<string | number | null | undefined>): number[] =>
      ids
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0);

    const fromContext = normalize(
      this.bookingStore.context()?.travelers?.map((t) => t.traveler_id) ?? [],
    );
    if (fromContext.length) {
      return fromContext;
    }

    const fromSearch = normalize(
      this.searchFacade.criteria()?.travelers?.map((t) => t.traveler_id) ?? [],
    );
    if (fromSearch.length) {
      return fromSearch;
    }

    return normalize(this.hotelSearchStore.travelerIds() ?? []);
  }

  private loadTravelerDetails(): void {
    const travelerIds = this.resolveSelectedTravelerIds();

    if (!travelerIds.length) {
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
        catchError((err) => {
          this.travelersDetailsLoading.set(false);
          const errorMessage = err?.message ?? this.translate.instant('HOTEL_BOOKING.ERROR_LOAD_TRAVELERS');
          this.travelersDetailsError.set(errorMessage);
          this.travelersDetails.set([]);
          return of(null);
        }),
      )
      .subscribe((res) => {
        this.travelersDetailsLoading.set(false);

        if (res && isTravelerDetailsResponseOk(res) && res.data?.travelers) {
          this.travelersDetails.set(mapApiTravelersResponseToFormItems(res));
          this.travelersDetailsError.set(null);
        } else {
          const errorMessage =
            res?.message ??
            (res === null ? this.translate.instant('HOTEL_BOOKING.ERROR_LOAD_TRAVELERS') : 'No traveler data');
          this.travelersDetailsError.set(errorMessage);
          this.travelersDetails.set([]);
        }
      });
  }
}

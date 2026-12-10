import { Injectable, inject, computed } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { catchError, of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { TrainOptionsService } from '../api/train-options.service';
import { TrainOptionsState } from './train-options.state';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { TrainCity, TrainTravelersData } from '../models/train.model';
import { normalizeTravelerIds } from '../../utils/helpers/train-format.util';
import { withPremiumEconomyClass } from '../../../../shared/utils/travel-class-options.util';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';

const titleCase = new TitleCasePipe();

@Injectable({ providedIn: 'root' })
export class TrainOptionsFacade {
  private readonly service = inject(TrainOptionsService);
  private readonly state = inject(TrainOptionsState);
  private readonly bookingState = inject(BookingStateService);
  private readonly translate = inject(TranslateService);

  readonly isLoading = this.state.isLoading.asReadonly();
  readonly error = this.state.error.asReadonly();

  // ── Raw data selectors (single computed per domain slice) ───
  private readonly searchOptions = computed(() => this.state.rawData()?.search_options ?? null);
  private readonly filterOpts = computed(() => this.state.rawData()?.filter_options ?? null);
  private readonly bookingOpts = computed(() => this.state.rawData()?.booking_options ?? null);
  /** Raw traveler rows from `loadTravelers()` (null until first response). */
  readonly travelersList = this.state.travelers.asReadonly();

  readonly cities = computed(() => this.searchOptions()?.cities ?? []);
  readonly tripTypes = computed(() => this.searchOptions()?.trip_types ?? []);
  readonly classes = computed(() => this.searchOptions()?.classes ?? []);
  readonly filterOptions = this.filterOpts;
  readonly bookingOptions = this.bookingOpts;

  // ── Dropdown-ready options (one computed per dropdown) ──────
  readonly cityOptions = computed<SelectOption[]>(() =>
    this.cities().map(c => ({ value: c.id.toString(), label: c.name }))
  );

  readonly tripTypeOptions = computed<SelectOption[]>(() =>
    this.tripTypes().map(t => ({ value: t.value, label: t.label }))
  );

  readonly tripTypeFormOptions = computed<SelectOption[]>(() =>
    this.tripTypes().map(t => ({ value: t.value, label: titleCase.transform(t.label) }))
  );

  readonly classOptions = computed<SelectOption[]>(() => {
    const mapped = this.classes().map(c => ({ value: c.value, label: c.label }));
    return withPremiumEconomyClass(mapped, this.translate.instant('PREMIUM_ECONOMY'));
  });

  readonly bookingTypeOptions = computed<SelectOption[]>(() =>
    (this.bookingOpts()?.booking_types ?? []).map(t => ({ value: t.value, label: t.label }))
  );

  readonly travelersOptions = computed<SelectOption[]>(() =>
    (this.travelersList() ?? []).map(t => ({ value: t.id.toString(), label: t.name }))
  );

  // ── Lookup maps (built once per data change) ───────────────
  private readonly cityMap = computed<Map<string, TrainCity>>(() => {
    const m = new Map<string, TrainCity>();
    this.cities().forEach(c => m.set(c.id.toString(), c));
    return m;
  });

  // ── Actions ─────────────────────────────────────────────────
  loadOptions(): void {
    if (this.state.isLoading() || this.state.rawData() !== null) return;
    this.state.setLoading(true);
    this.service.getOptions().pipe(
      catchError(err => {
        this.state.setError(err?.message ?? 'Failed to load train options');
        return of(null);
      })
    ).subscribe(res => {
      if (res?.data) this.state.setData(res.data);
      this.state.setLoading(false);
    });
  }

  /** Fetches travelers from API (call when opening train search; not cached). */
  loadTravelers(): void {
    this.service.getTravelers(
      this.bookingState.corporateId(),
      mapTripBookingTypeToServiceBookingFor(
        this.bookingState.bookingType() || TripBookingType.Business,
      ),
    ).pipe(
      catchError(err => {
        this.state.setError(err?.message ?? 'Failed to load travelers');
        return of(null);
      })
    ).subscribe(res => {
      if (res?.data) {
        this.state.travelers.set(res.data);
      }
    });
  }

  /** Loads travelers only if not already in state (train booking steps after search). */
  ensureTravelersLoaded(): void {
    if (this.state.travelers() !== null) {
      return;
    }
    this.loadTravelers();
  }

  // ── Lookup helpers (imperative — called from templates) ─────
  getCityById(id: number): TrainCity | undefined {
    return this.cityMap().get(id.toString());
  }

  getCityNameById(id: string | number | null): string {
    if (!id) return '';
    return this.cityMap().get(id.toString())?.name ?? '';
  }

  getCityDetailById(id: string | number | null): string {
    if (!id) return '';
    const city = this.cityMap().get(id.toString());
    if (!city) return '';
    const stations = this.searchOptions()?.stations ?? [];
    const station = stations.find(s => s.name.toLowerCase().includes(city.name.toLowerCase()));
    return station ? `${station.code}, ${station.full_name}` : city.name;
  }

  getBookingForSecondaryDetail(selection: unknown): string {
    const ids = normalizeTravelerIds(selection)
      .map(v => Number(v))
      .filter(id => Number.isFinite(id) && id > 0);
    if (!ids.length) return '';

    const list = this.travelersList() ?? [];
    const first = list.find(t => t.id === ids[0]);
    const firstLabel = first?.email ?? first?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getTravelerById(travelerId: string | number | null): TrainTravelersData | null {
    if (!travelerId) return null;
    const id = Number(travelerId);
    if (isNaN(id)) return null;
    return this.travelersList()?.find(t => t.id === id) ?? null;
  }
}

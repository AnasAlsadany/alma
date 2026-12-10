import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subject, switchMap } from 'rxjs';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { ExcursionSearchFacade } from '../../state/excursion-search.facade';
import {
  buildExcursionSearchRequest,
  mapExcursionBookingFor,
  toApiExcursionType,
} from '../../utils/excursion-search.util';
import { TripBookingType } from 'src/app/feature/booking-trip/shared/models/trip-booking-type.model';
import {
  formatDateForSearchBar,
  normalizeTravelerIds,
  toISODateString,
} from 'src/app/feature/booking-trip/pages/hotel-booking/utils/hotel-search.utils';
import { HotelSearchFacade } from 'src/app/feature/booking-trip/pages/hotel-booking/services';
import { BookingStateService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from 'src/app/feature/booking-trip/utils/helpers/clear-booking-for-on-corporate-change.util';
import {
  buildSearchTravelers,
  searchTravelersToIds,
} from 'src/app/feature/booking-trip/utils/helpers/search-travelers.util';
import type { ExcursionType } from '../../data-access/models/excursion-type';
import { isExcursionType } from '../../data-access/models/excursion-type';
import type { ExcursionLocation } from '../../data-access/models/excursion-search.model';
import {
  ExcursionApiService,
  mapLocationLabel,
} from '../../data-access/api/excursion-api.service';

@Component({
  selector: 'app-searchbar-excursion-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-excursion-list.component.html',
  styleUrl: './searchbar-excursion-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarExcursionListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ExcursionApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly bookingState = inject(BookingStateService);

  private readonly routeType = toSignal(
    this.route.paramMap,
    { requireSync: false },
  );

  readonly excursionSearchForm = this.fb.group({
    location: ['' as string | number, Validators.required],
    category: ['' as string | number],
    date: [null as Date | string | null, Validators.required],
    time: [''],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  readonly locationOptions = signal<SelectOption[]>([]);
  readonly categoryOptions = signal<SelectOption[]>([]);

  readonly excursionType = computed<ExcursionType>(() => {
    const fromRoute = this.routeType()?.get('type');
    if (isExcursionType(fromRoute)) {
      return fromRoute;
    }
    const stored = this.searchFacade.criteria()?.excursion_type;
    if (stored === 'dining') return 'dining';
    if (stored === 'movie') return 'movie';
    return 'all-activity';
  });

  readonly showCategory = computed(() => this.excursionType() === 'all-activity');
  readonly showTime = computed(() => this.excursionType() === 'dining');

  /** Past dates are disabled in the date picker (today remains selectable). */
  readonly todayDate = signal((() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  })());

  readonly allTravelers = this.hotelSearchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((traveler) => traveler.canBook),
  );
  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: traveler.id.toString(),
      label: traveler.name,
    })),
  );

  private readonly locationSearch$ = new Subject<string>();

  constructor() {
    effect(() => {
      const criteria = this.searchFacade.criteria();
      if (!criteria) {
        return;
      }

      this.excursionSearchForm.patchValue(
        {
          location: criteria.location_id || '',
          category: criteria.category_id || '',
          date: criteria.activity_date || null,
          time: criteria.time || '',
          bookingFor: searchTravelersToIds(criteria.travelers ?? []).map((id) =>
            String(id),
          ),
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    this.hotelSearchFacade.loadTravelers();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.excursionSearchForm.get('bookingFor'),
    );
    this.loadLocations();
    this.loadCategories();
    this.setupLocationSearch();
    this.syncTimeValidator();
  }

  onLocationSearch(term: string | number | unknown): void {
    this.locationSearch$.next(String(term ?? ''));
  }

  onSubmit(): void {
    this.syncTimeValidator();
    this.excursionSearchForm.markAllAsTouched();

    const bookingForIds = normalizeTravelerIds(
      this.excursionSearchForm.get('bookingFor')?.value,
    );
    if (!bookingForIds.length) {
      this.excursionSearchForm.get('bookingFor')?.setErrors({ required: true });
      return;
    }

    if (this.excursionSearchForm.invalid) {
      return;
    }

    const request = this.buildSearchRequest();
    if (!request) {
      return;
    }
    this.searchFacade.setCriteria(request);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  getSelectedLocationLabel(): string {
    const value = this.excursionSearchForm.get('location')?.value;
    if (value === '' || value == null) {
      return '';
    }
    return (
      this.locationOptions().find((option) => String(option.value) === String(value))
        ?.label ?? String(value)
    );
  }

  getSelectedCategoryLabel(): string {
    const value = this.excursionSearchForm.get('category')?.value;
    if (value === '' || value == null) {
      return '';
    }
    return (
      this.categoryOptions().find((option) => String(option.value) === String(value))
        ?.label ?? String(value)
    );
  }

  openTimePicker(event: Event): void {
    const input = (event.currentTarget as HTMLElement).querySelector(
      'input',
    ) as HTMLInputElement | null;
    if (!input) {
      return;
    }
    input.focus();
    input.showPicker?.();
  }

  hasTravelerSelection(): boolean {
    return normalizeTravelerIds(this.excursionSearchForm.get('bookingFor')?.value)
      .length > 0;
  }

  getSelectedTravelerLabel(): string {
    const ids = normalizeTravelerIds(
      this.excursionSearchForm.get('bookingFor')?.value,
    );
    if (!ids.length) {
      return '';
    }
    const first = this.bookingForOptions().find(
      (option) => String(option.value) === String(ids[0]),
    );
    const firstLabel = first?.label ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getFormattedDate(controlName: string): string {
    return formatDateForSearchBar(this.excursionSearchForm.get(controlName)?.value);
  }

  private setupLocationSearch(): void {
    this.locationSearch$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => this.api.getLocations(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((locations) => {
        this.setLocationOptions(locations);
      });
  }

  private loadLocations(): void {
    this.api
      .getLocations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((locations) => {
        this.setLocationOptions(locations);
      });
  }

  private setLocationOptions(locations: ExcursionLocation[]): void {
    const options: SelectOption[] = locations.map((location) => ({
      value: location.id,
      label: mapLocationLabel(location),
    }));
    const selected = this.excursionSearchForm.get('location')?.value;
    if (
      selected !== '' &&
      selected != null &&
      !options.some((option) => String(option.value) === String(selected))
    ) {
      const current = this.locationOptions().find(
        (option) => String(option.value) === String(selected),
      );
      if (current) {
        options.unshift(current);
      }
    }
    this.locationOptions.set(options);
  }

  private loadCategories(): void {
    this.api
      .getMeta('all_activity')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((meta) => {
        this.categoryOptions.set(
          meta.categories.map((category) => ({
            value: category.id,
            label: category.name,
          })),
        );
      });
  }

  private syncTimeValidator(): void {
    const timeControl = this.excursionSearchForm.get('time');
    if (!timeControl) {
      return;
    }
    if (this.excursionType() === 'dining') {
      timeControl.setValidators(Validators.required);
    } else {
      timeControl.clearValidators();
    }
    timeControl.updateValueAndValidity({ emitEvent: false });
  }

  private buildSearchRequest() {
    const value = this.excursionSearchForm.getRawValue();
    const travelerIds = normalizeTravelerIds(value.bookingFor)
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id) && id > 0);
    const searchTravelers = buildSearchTravelers(
      travelerIds,
      'flight',
      this.travelers().map((traveler) => ({
        id: Number(traveler.id),
        type: traveler.type ?? 'user',
      })),
    );

    return buildExcursionSearchRequest({
      excursionType: toApiExcursionType(this.excursionType()),
      locationId: Number(value.location),
      activityDate: toISODateString(value.date),
      adults: searchTravelers.length || 1,
      bookingFor: this.resolveBookingFor(),
      travelers: searchTravelers,
      categoryId:
        value.category !== '' && value.category != null
          ? Number(value.category)
          : undefined,
      time: value.time ? String(value.time) : undefined,
    });
  }

  private resolveBookingFor(): ReturnType<typeof mapExcursionBookingFor> {
    return mapExcursionBookingFor(
      this.bookingState.bookingType() || TripBookingType.Business,
    );
  }
}

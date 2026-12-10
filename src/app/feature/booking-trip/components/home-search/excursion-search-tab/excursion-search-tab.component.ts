import {
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  debounceTime,
  distinctUntilChanged,
  Subject,
  switchMap,
  take,
} from 'rxjs';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { RoutingUtil } from '../../../utils/routing.util';
import { AuthService } from '../../../../Auth/auth.service';
import { ProfileService } from '../../../../profile/profile.service';
import {
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/hotel-booking/utils/hotel-search.utils';
import { HotelSearchFacade } from '../../../pages/hotel-booking/services';
import type { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';
import { buildSearchTravelers } from '../../../utils/helpers/search-travelers.util';
import type { ExcursionType } from '../../../pages/excursion-booking/data-access/models/excursion-type';
import type { ApiExcursionType } from '../../../pages/excursion-booking/data-access/models/excursion-search.model';
import { mapExcursionBookingFor } from '../../../pages/excursion-booking/utils/excursion-search.util';
import { TripBookingType } from '../../../shared/models/trip-booking-type.model';
import {
  ExcursionApiService,
  mapLocationLabel,
} from '../../../pages/excursion-booking/data-access/api/excursion-api.service';
import { ExcursionSearchFacade } from '../../../pages/excursion-booking/state/excursion-search.facade';
import {
  buildExcursionSearchRequest,
  toApiExcursionType,
} from '../../../pages/excursion-booking/utils/excursion-search.util';

@Component({
  selector: 'app-excursion-search-tab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    InputTextComponent,
    RadioInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './excursion-search-tab.component.html',
  styleUrl: './excursion-search-tab.component.css',
})
export class ExcursionSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly api = inject(ExcursionApiService);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly bookingState = inject(BookingStateService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);

  private profileFallbackRequested = false;
  private readonly travelersLoadAttempted = signal(false);

  readonly excursionSearchForm = this.fb.group({
    excursionType: ['all-activity' as ExcursionType],
    location: ['' as string | number, Validators.required],
    category: ['' as string | number],
    date: [null as Date | string | null, Validators.required],
    time: [''],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  readonly excursionTypeOptions = [
    { value: 'all-activity', label: 'EXCURSION_SEARCH.ALL_ACTIVITY' },
    { value: 'dining', label: 'EXCURSION_SEARCH.DINING' },
    { value: 'movie', label: 'EXCURSION_SEARCH.MOVIE' },
  ];

  readonly locationOptions = signal<SelectOption[]>([]);
  readonly categoryOptions = signal<SelectOption[]>([]);
  readonly selectedType = signal<ExcursionType>('all-activity');

  /** Past dates are disabled in the date picker (today remains selectable). */
  readonly todayDate = signal((() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  })());
  readonly profileTraveler = signal<Traveler | null>(null);

  readonly showCategory = computed(() => this.selectedType() === 'all-activity');
  readonly showTime = computed(() => this.selectedType() === 'dining');

  readonly allTravelers = this.hotelSearchFacade.travelers;
  readonly travelers = computed(() => {
    const bookable = this.allTravelers().filter((traveler) => traveler.canBook);
    if (bookable.length) {
      return bookable;
    }
    const profile = this.profileTraveler();
    return profile ? [profile] : [];
  });
  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: traveler.id.toString(),
      label: traveler.name,
    })),
  );

  private readonly locationSearch$ = new Subject<string>();

  @ViewChild('locationSelect') locationSelect!: SelectInputComponent;
  @ViewChild('categorySelect') categorySelect!: SelectInputComponent;
  @ViewChild('datePicker') datePicker!: CustomDatePickerComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;

  private readonly ignoreSelectors =
    '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body,.input-wrapper,.form-input';

  constructor() {
    effect(() => {
      if (!this.travelersLoadAttempted()) {
        return;
      }
      const loading = this.hotelSearchFacade.travelersLoading();
      const list = this.allTravelers();
      if (loading) {
        return;
      }
      if (list.length > 0) {
        this.profileTraveler.set(null);
        this.profileFallbackRequested = false;
        return;
      }
      if (this.profileFallbackRequested) {
        return;
      }
      this.profileFallbackRequested = true;
      this.applyProfileTravelerFallback();
    });
  }

  ngOnInit(): void {
    this.registerWithParentForm();
    this.travelersLoadAttempted.set(true);
    this.hotelSearchFacade.loadTravelers();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.excursionSearchForm.get('bookingFor'),
    );
    this.loadLocations();
    this.loadCategories('all_activity');
    this.setupExcursionTypeListener();
    this.setupLocationSearch();
  }

  onLocationSearch(term: string | number | unknown): void {
    this.locationSearch$.next(String(term ?? ''));
  }

  onSubmit(): void {
    this.syncTimeValidator();
    this.excursionSearchForm.markAllAsTouched();
    if (this.excursionSearchForm.invalid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.excursionSearchForm.getRawValue();
    const uiType = (formValue.excursionType || 'all-activity') as ExcursionType;

    const locationValue = formValue.location;
    if (locationValue === '' || locationValue == null) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const selectedLocation = this.locationOptions().find(
      (option) => String(option.value) === String(locationValue),
    );
    if (!selectedLocation) {
      this.showError('INVALID_LOCATION');
      return;
    }

    if (!formValue.date) {
      this.showError('SELECT_DATES');
      return;
    }

    const activityDate = toISODateString(formValue.date);
    if (!activityDate) {
      this.showError('INVALID_DATES');
      return;
    }
    if (!this.validateActivityDate(activityDate)) {
      return;
    }

    if (uiType === 'dining' && !String(formValue.time ?? '').trim()) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    if (!bookingForIds.length) {
      this.excursionSearchForm.get('bookingFor')?.setErrors({ required: true });
      this.excursionSearchForm.get('bookingFor')?.markAsTouched();
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const selectedTravelers = this.travelers().filter((traveler) =>
      bookingForIds.some((id) => String(id) === String(traveler.id)),
    );
    const invalidTraveler = selectedTravelers.find(
      (traveler) => traveler.canBook === false || traveler.has_complete_profile === false,
    );
    if (invalidTraveler) {
      this.handleIncompleteProfile(invalidTraveler);
      return;
    }

    const apiType = toApiExcursionType(uiType);
    const request = this.buildSearchRequest(apiType);
    if (!request || !request.location_id || !request.activity_date) {
      this.showError('INVALID_SEARCH');
      return;
    }

    this.searchFacade.setCriteria(request);
    this.routingUtil
      .navigate(`excursions/list/${uiType}`)
      .catch(() => this.showError('NAVIGATION_FAILED'));
  }

  getDateSubtext(controlName: string): string {
    return this.formatDateDay(this.excursionSearchForm.get(controlName)?.value);
  }

  getFormattedDate(controlName: string): string {
    return this.formatDateShort(this.excursionSearchForm.get(controlName)?.value);
  }

  getBookingForDetail(): string {
    const ids = normalizeTravelerIds(
      this.excursionSearchForm.get('bookingFor')?.value,
    );
    if (!ids.length) {
      return '';
    }

    const firstTraveler = this.travelers().find(
      (traveler) => String(traveler.id) === String(ids[0]),
    );
    const firstLabel =
      firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  openLocationDropdown = (event: Event) =>
    this.handleFieldClick(event, this.locationSelect);
  openCategoryDropdown = (event: Event) =>
    this.handleFieldClick(event, this.categorySelect);
  openDatePicker = (event: Event) => this.handleFieldClick(event, this.datePicker);
  openBookingForDropdown = (event: Event) =>
    this.handleFieldClick(event, this.bookingForSelect);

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

  private handleFieldClick(
    event: Event,
    component: SelectInputComponent | CustomDatePickerComponent | null,
  ): void {
    if (!component || (event.target as HTMLElement).closest(this.ignoreSelectors)) {
      return;
    }
    if ('toggleDropdown' in component) {
      component.toggleDropdown();
    } else if ('toggleCalendar' in component) {
      component.toggleCalendar();
    }
  }

  private registerWithParentForm(): void {
    try {
      this.parentForm.form.addControl('excursionSearch', this.excursionSearchForm);
    } catch {
      // Parent form not available
    }
  }

  private setupExcursionTypeListener(): void {
    this.excursionSearchForm
      .get('excursionType')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => {
        const nextType = (type || 'all-activity') as ExcursionType;
        this.selectedType.set(nextType);
        if (nextType === 'all-activity') {
          this.excursionSearchForm.patchValue({ time: '' });
          this.loadCategories('all_activity');
        } else {
          this.excursionSearchForm.patchValue({ category: '' });
          this.categoryOptions.set([]);
        }
        this.syncTimeValidator();
      });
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
        this.locationOptions.set(
          locations.map((location) => ({
            value: location.id,
            label: mapLocationLabel(location),
          })),
        );
      });
  }

  private loadLocations(): void {
    this.api
      .getLocations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((locations) => {
        this.locationOptions.set(
          locations.map((location) => ({
            value: location.id,
            label: mapLocationLabel(location),
          })),
        );
      });
  }

  private loadCategories(type: ApiExcursionType): void {
    this.api
      .getMeta(type)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((meta) => {
        this.categoryOptions.set(
          meta.categories.map((category) => ({
            value: category.id,
            label: category.name,
          })),
        );
        if (meta.locations.length && this.locationOptions().length === 0) {
          this.locationOptions.set(
            meta.locations.map((location) => ({
              value: location.id,
              label: mapLocationLabel(location),
            })),
          );
        }
      });
  }

  private syncTimeValidator(): void {
    const timeControl = this.excursionSearchForm.get('time');
    if (!timeControl) {
      return;
    }
    if (this.excursionSearchForm.get('excursionType')?.value === 'dining') {
      timeControl.setValidators(Validators.required);
    } else {
      timeControl.clearValidators();
    }
    timeControl.updateValueAndValidity({ emitEvent: false });
  }

  private buildSearchRequest(apiType: ApiExcursionType) {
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
      excursionType: apiType,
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

  private applyProfileTravelerFallback(): void {
    this.profileService
      .getProfile(true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const user = this.extractProfileUser(response);
          if (user) {
            this.setProfileTraveler(user);
            return;
          }
          this.setProfileTravelerFromAuth();
        },
        error: () => this.setProfileTravelerFromAuth(),
      });
  }

  private setProfileTravelerFromAuth(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser?.id) {
      return;
    }
    this.setProfileTraveler({
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
    });
  }

  private extractProfileUser(
    response: unknown,
  ): { id: number; name: string; email: string } | null {
    if (!response || typeof response !== 'object') {
      return null;
    }
    const root = response as Record<string, unknown>;
    const user =
      root['user'] && typeof root['user'] === 'object'
        ? (root['user'] as Record<string, unknown>)
        : root;
    const id = Number(user['id']);
    if (!Number.isFinite(id) || id <= 0) {
      return null;
    }
    return {
      id,
      name: String(user['name'] ?? ''),
      email: String(user['email'] ?? ''),
    };
  }

  private setProfileTraveler(user: {
    id: number;
    name?: string;
    email?: string;
  }): void {
    this.profileTraveler.set({
      id: user.id,
      name: user.name ?? '',
      email: user.email ?? '',
      has_complete_profile: true,
      canBook: true,
      type: 'user',
      displayName: user.name ?? '',
    });

    const control = this.excursionSearchForm.get('bookingFor');
    const selected = normalizeTravelerIds(control?.value);
    if (!selected.length) {
      control?.setValue([String(user.id)]);
    }
  }


  private handleIncompleteProfile(traveler: Traveler): void {
    this.toastr.warning(
      'Selected traveler must complete their profile before booking',
      'Incomplete Profile',
      { timeOut: 5000 },
    );
    setTimeout(() => {
      void this.router.navigate([
        traveler.profileCompletionUrl || '/profile/complete',
      ]);
    }, 1000);
  }

  private showError(messageKey: string): void {
    const fullKey = `ERRORS.${messageKey}`;
    this.translate
      .get(fullKey)
      .pipe(take(1))
      .subscribe((msg) => {
        this.toastr.error(msg, '', { timeOut: 4000 });
      });
  }

  private validateActivityDate(activityDate: string): boolean {
    const selected = new Date(activityDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selected.setHours(0, 0, 0, 0);

    if (Number.isNaN(selected.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (selected < today) {
      this.showError('PAST_DATE');
      return false;
    }
    return true;
  }

  private formatDateDay(dateValue: Date | string | null | undefined): string {
    const date = this.parseDate(dateValue);
    if (!date) return '';
    const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    return days[date.getDay()];
  }

  private formatDateShort(dateValue: Date | string | null | undefined): string {
    const date = this.parseDate(dateValue);
    if (!date) return '';
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return `${date.getDate()} ${months[date.getMonth()]}'${date.getFullYear().toString().slice(-2)}`;
  }

  private parseDate(dateValue: Date | string | null | undefined): Date | null {
    if (!dateValue) return null;
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    return Number.isNaN(date.getTime()) ? null : date;
  }
}

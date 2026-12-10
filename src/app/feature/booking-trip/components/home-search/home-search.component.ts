import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, distinctUntilChanged, of } from 'rxjs';

import {
  RadioInputComponent,
  RadioOption,
} from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { AppShowIfDirective } from '../../directives/app-show-if.directive';
import { BookingStateService } from '../../pages/flight-bookings/services/state/booking.state';
import { AuthService } from '../../../Auth/auth.service';
import { DelegatedAccessService } from '../../../delegated-access/delegated-access.service';
import { ClientService } from '../../../myAlma/client/services/client.service';
import { HotelSearchFacade } from '../../pages/hotel-booking/services/state/hotel-search.facade';
import { CabSearchFacade } from '../../pages/cab-booking/services/state/cab-search.facade';
import { CruiseSearchFacade } from '../../pages/cruises-booking/services/state/cruise-search.facade';
import { FlightsOptionsFacade } from '../../pages/flight-bookings/services/state/flights-options.facade';
import { TrainOptionsFacade } from '../../pages/trains-booking/services/state/train-options.facade';
import { HolidaySearchFacade } from '../../pages/holiday-booking/services';
import { InsuranceSearchFacade } from '../../pages/insurance-booking/services/state/insurance-search.facade';
import { VisaSearchFacade } from '../../pages/visas-booking/services';
import { TripBookingType, type TripBookingForType } from '../../shared/models/trip-booking-type.model';

import type { TabDefinition, UiRole } from './models/home-search.models';
import {
  ACCOUNT_PREFIX_SEGMENTS,
  ALMA_DISALLOWED_BOOKING_TYPES,
  AUTH_ROLE_TO_UI_ROLE,
  BOOKING_OPTIONS_ALMA,
  BOOKING_OPTIONS_CORPORATE,
  BOOKING_OPTIONS_STAFF,
  BOOKING_TRIP_BASE_PATH,
  CORPORATE_DISALLOWED_BOOKING_TYPES,
  STAFF_DISALLOWED_BOOKING_TYPES,
  DEFAULT_TAB_ROUTE,
  HOME_SEARCH_TABS,
  VALID_BOOKING_TYPES,
} from './constants/home-search.constants';
import {
  getRememberedHomeSearchTab,
  rememberHomeSearchTab,
  rememberHomeSearchTabFromUrl,
} from '../../utils/home-search-tab-memory.util';

@Component({
  selector: 'app-home-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RadioInputComponent,
    SelectInputComponent,
    TranslateModule,
    AppShowIfDirective,
  ],
  templateUrl: './home-search.component.html',
  styleUrl: './home-search.component.css',
})
export class HomeSearchComponent implements OnInit {

  private readonly formBuilder = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective, { optional: true });
  private readonly router = inject(Router);
  private readonly bookingState = inject(BookingStateService);
  private readonly auth = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly clientService = inject(ClientService);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly cruiseSearchFacade = inject(CruiseSearchFacade);
  private readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
  private readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly holidaySearchFacade = inject(HolidaySearchFacade);
  private readonly insuranceSearchFacade = inject(InsuranceSearchFacade);
  private readonly visaSearchFacade = inject(VisaSearchFacade);
  private readonly destroyRef = inject(DestroyRef);


  readonly bookingTypeChange = output<TripBookingForType>();

  readonly homeSearchForm = this.formBuilder.group({
    bookingType: [TripBookingType.Business as TripBookingForType],
    corporateId: [this.bookingState.corporateId() as string | number | null],
  });

  readonly corporateOptions = signal<SelectOption[]>([]);

  readonly tabs: readonly TabDefinition[] = HOME_SEARCH_TABS;
  readonly bookingOptionsCorporate: RadioOption[] = BOOKING_OPTIONS_CORPORATE;
  readonly bookingOptionsStaff: RadioOption[] = BOOKING_OPTIONS_STAFF;
  readonly bookingOptionsAlma: RadioOption[] = BOOKING_OPTIONS_ALMA;

  visibleTabs(): readonly TabDefinition[] {
    const role = this.resolveUiRole();
    return this.tabs.filter((tab) => !tab.hiddenForRoles?.includes(role));
  }


  ngOnInit(): void {
    this.registerWithParentForm();
    this.syncFormWithStoredState();
    this.setDefaultBusinessBookingType();
    this.coerceBookingTypeToAllowedOptions();
    this.loadCorporateOptionsIfSuperAdmin();
    this.emitInitialBookingType();
    this.subscribeToBookingTypeChanges();
    this.subscribeToCorporateChanges();
    rememberHomeSearchTabFromUrl(this.router.url);
    this.navigateToDefaultTabIfOnRoot();
  }


  navigateToTab(tabName: string): void {
    const tab = this.visibleTabs().find((t) => t.name === tabName);
    if (!tab) return;

    rememberHomeSearchTab(tab.route);

    const prefix = this.resolveAccountPrefix();
    const route = prefix
      ? `/${prefix}/${BOOKING_TRIP_BASE_PATH}/${tab.route}`
      : `/${BOOKING_TRIP_BASE_PATH}/${tab.route}`;

    void this.router.navigate([route]);
  }

  isActiveTab(tabName: string): boolean {
    const tab = this.visibleTabs().find((t) => t.name === tabName);
    return tab ? this.router.url.includes(`/${BOOKING_TRIP_BASE_PATH}/${tab.route}`) : false;
  }

  openDatePicker(datePicker: CustomDatePickerComponent, event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    datePicker.toggleCalendar();
  }


  private registerWithParentForm(): void {
    try {
      this.parentForm?.form.addControl('homeSearch', this.homeSearchForm);
    } catch {
      // Safe to ignore — form registration is optional
    }
  }

  private syncFormWithStoredState(): void {
    const stored = this.bookingState.bookingType();
    if (this.bookingTypeControl.value !== stored) {
      this.bookingTypeControl.patchValue(stored, { emitEvent: false });
    }

    const storedCorporateId = this.bookingState.corporateId();
    if (this.corporateIdControl.value !== storedCorporateId) {
      this.corporateIdControl.patchValue(storedCorporateId, { emitEvent: false });
    }
  }

  private emitInitialBookingType(): void {
    const initial = this.bookingTypeControl.value;
    if (!this.isValidBookingType(initial)) return;

    if (this.bookingState.bookingType() !== initial) {
      this.bookingState.setBookingType(initial);
    }
    this.bookingTypeChange.emit(initial);
  }

  private subscribeToBookingTypeChanges(): void {
    this.bookingTypeControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        if (!this.isValidBookingType(val)) return;
        this.bookingState.setBookingType(val);
        this.bookingTypeChange.emit(val);
        this.reloadActiveTabTravelersForBookingType();
      });
  }

  /** Refresh only the active tab travelers API that uses booking_for. */
  private reloadActiveTabTravelersForBookingType(): void {
    const url = this.router.url;
    const base = `/${BOOKING_TRIP_BASE_PATH}/`;

    if (url.includes(`${base}visa`)) {
      this.visaSearchFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}cruise`)) {
      this.cruiseSearchFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}flight`)) {
      this.flightsOptionsFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}hotel`) || url.includes(`${base}excursion`)) {
      this.hotelSearchFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}cab`)) {
      this.cabSearchFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}train`)) {
      this.trainOptionsFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}holiday`)) {
      this.holidaySearchFacade.loadTravelers();
      return;
    }
    if (url.includes(`${base}insurance`)) {
      this.insuranceSearchFacade.loadTravelers();
    }
  }

  private subscribeToCorporateChanges(): void {
    this.corporateIdControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string | number | null) => {
        const parsed =
          value == null || value === ''
            ? null
            : Number(value);
        this.bookingState.setCorporateId(
          parsed != null && Number.isFinite(parsed) ? parsed : null,
        );
        if (this.isSuperAdmin()) {
          // Same as booking-type: only refresh the active tab (flight/hotel/cab/
          // holiday/insurance share /api/travelers — reloading all duplicated that call).
          this.reloadActiveTabTravelersForBookingType();
        }
      });
  }

  private loadCorporateOptionsIfSuperAdmin(): void {
    if (!this.isSuperAdmin()) {
      return;
    }

    this.clientService
      .getAllCorporates(1, 500, { is_active: true })
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        const options = (response?.data ?? []).map((corporate) => ({
          value: corporate.id,
          label: corporate.corporate_profile?.name ?? corporate.name,
        }));
        this.corporateOptions.set(options);
      });
  }

  private isSuperAdmin(): boolean {
    return this.auth.getCurrentUser()?.role?.toLowerCase() === 'super_admin';
  }

  private navigateToDefaultTabIfOnRoot(): void {
    if (!this.isBookingTripRootUrl(this.router.url)) return;

    const rememberedTab = getRememberedHomeSearchTab(DEFAULT_TAB_ROUTE);
    const visibleTab =
      this.visibleTabs().find((tab) => tab.route === rememberedTab)?.route ??
      DEFAULT_TAB_ROUTE;

    const prefix = this.resolveAccountPrefix();
    const defaultRoute = prefix
      ? `/${prefix}/${BOOKING_TRIP_BASE_PATH}/${visibleTab}`
      : `/${BOOKING_TRIP_BASE_PATH}/${visibleTab}`;

    void this.router.navigate([defaultRoute], { replaceUrl: false });
  }

  /** First travelers call should always use booking_for=business. */
  private setDefaultBusinessBookingType(): void {
    this.bookingTypeControl.patchValue(TripBookingType.Business, { emitEvent: false });
    this.bookingState.setBookingType(TripBookingType.Business);
  }

  /** Aligns the form value with the radio options available for the current auth role. */
  private coerceBookingTypeToAllowedOptions(): void {
    const role = this.resolveUiRole();
    const current = this.bookingTypeControl.value as string | undefined;

    if (!current || !this.isValidBookingType(current)) {
      this.setDefaultBusinessBookingType();
      return;
    }

    const isDisallowed =
      (role === 'alma' && ALMA_DISALLOWED_BOOKING_TYPES.has(current)) ||
      (role === 'corporate' && CORPORATE_DISALLOWED_BOOKING_TYPES.has(current)) ||
      (role === 'staff' && STAFF_DISALLOWED_BOOKING_TYPES.has(current));

    if (isDisallowed) {
      this.setDefaultBusinessBookingType();
    }
  }

  private resolveUiRole(): UiRole {
    const authRole = this.auth.getCurrentUser()?.role?.toLowerCase() ?? '';
    const role = (AUTH_ROLE_TO_UI_ROLE[authRole] as UiRole | undefined) ?? 'alma';
    // TMC with active company: same corporate booking types as corporate_admin (no Personal).
    if (role === 'staff' && this.delegated.managesCorporate()) {
      return 'corporate';
    }
    return role;
  }

  private resolveAccountPrefix(): string {
    const url = this.router.url;
    return ACCOUNT_PREFIX_SEGMENTS.find(({ segment }) => url.includes(segment))?.prefix ?? '';
  }

  private isBookingTripRootUrl(url: string): boolean {
    return url.endsWith(`/${BOOKING_TRIP_BASE_PATH}`);
  }

  private isValidBookingType(val: unknown): val is TripBookingForType {
    return typeof val === 'string' && VALID_BOOKING_TYPES.has(val);
  }

  private get bookingTypeControl() {
    return this.homeSearchForm.controls.bookingType;
  }

  private get corporateIdControl() {
    return this.homeSearchForm.controls.corporateId;
  }
}

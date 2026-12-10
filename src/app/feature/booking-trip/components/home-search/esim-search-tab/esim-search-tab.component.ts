import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  signal,
  computed,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  NonNullableFormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { combineLatest } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs';
import { EsimCatalogApiService } from 'src/app/feature/booking-trip/pages/esim-booking/shared/api/esim-catalog-api.service';
import { EsimTravelersApiService } from 'src/app/feature/booking-trip/pages/esim-booking/shared/api/esim-travelers-api.service';
import { Destination } from 'src/app/feature/booking-trip/pages/esim-booking/shared/models/esim-catalog.model';
import {
  EsimTraveler,
  EsimTravelersParams,
} from 'src/app/feature/booking-trip/pages/esim-booking/shared/models/esim-traveler.model';
import { EsimBookingStateService } from 'src/app/feature/booking-trip/pages/esim-booking/shared/state/esim-booking-state.service';
import { mapEsimBookingFor } from 'src/app/feature/booking-trip/pages/esim-booking/shared/utils/esim-booking.util';
import { BookingStateService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/state/booking.state';

@Component({
  selector: 'app-esim-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SelectInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './esim-search-tab.component.html',
  styleUrl: './esim-search-tab.component.css',
})
export class EsimSearchTabComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly parentForm = inject(FormGroupDirective, { optional: true });
  private readonly router = inject(Router);
  private readonly translateService = inject(TranslateService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly travelersApi = inject(EsimTravelersApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly bookingState = inject(BookingStateService);

  readonly destinations = signal<Destination[]>([]);
  readonly travelers = signal<EsimTraveler[]>([]);
  readonly countryOptions = signal<SelectOption[]>([]);
  readonly bookingForOptions = signal<SelectOption[]>([]);
  readonly isSubmitting = signal(false);

  readonly esimSearchForm = this.fb.group({
    country: ['', Validators.required],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  readonly formValue = computed(() => this.esimSearchForm.getRawValue());

  private readonly bookingType$ = toObservable(this.bookingState.bookingType);
  private readonly corporateId$ = toObservable(this.bookingState.corporateId);

  ngOnInit(): void {
    this.initializeParentForm();
    this.loadDestinations();
    this.subscribeToTravelers();
  }

  private initializeParentForm(): void {
    try {
      if (this.parentForm?.form) {
        this.parentForm.form.addControl('esimSearch', this.esimSearchForm);
      }
    } catch (error) {
      console.warn('Parent form not available:', error);
    }
  }

  private loadDestinations(): void {
    this.catalogApi
      .getDestinations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((destinations) => {
        this.destinations.set(destinations);
        this.stateService.setDestinations(destinations);
        this.countryOptions.set(
          destinations.map((destination) => ({
            value: String(destination.id),
            label: destination.name,
          })),
        );
      });
  }

  private subscribeToTravelers(): void {
    combineLatest([this.bookingType$, this.corporateId$])
      .pipe(
        switchMap(() => this.travelersApi.getTravelers(this.buildTravelersParams())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.travelers.set(data.travelers);
        // Share the list with the following steps (mirrors
        // `setDestinations` above): the listing's Booking For
        // options reuse these exact travelers instead of refetching
        // a possibly differently scoped list.
        this.stateService.setApiTravelers(data.travelers);
        this.bookingForOptions.set(
          data.travelers.map((traveler) => ({
            value: String(traveler.id),
            label: traveler.name,
          })),
        );

        const selected = this.selectedTravelerIds();
        const validIds = selected.filter((id) =>
          data.travelers.some((traveler) => String(traveler.id) === id),
        );
        if (validIds.length !== selected.length) {
          this.esimSearchForm.patchValue(
            { bookingFor: validIds },
            { emitEvent: false },
          );
        }
      });
  }

  private buildTravelersParams(): EsimTravelersParams {
    const params: EsimTravelersParams = {
      booking_for: mapEsimBookingFor(this.bookingState.bookingType()),
    };
    const corporateId = this.bookingState.corporateId();
    if (
      corporateId != null &&
      Number.isFinite(corporateId) &&
      corporateId > 0
    ) {
      params.corporate_id = corporateId;
    }
    return params;
  }

  getCountryDetail(): string {
    return '';
  }

  getBookingForDetail(): string {
    const ids = this.selectedTravelerIds();
    if (!ids.length) {
      return '';
    }

    const firstTraveler = this.travelers().find(
      (item) => String(item.id) === ids[0],
    );
    const firstLabel = firstTraveler?.email ?? '';
    if (!firstLabel) {
      return '';
    }
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  private getAccountPrefix(): string {
    const url = this.router.url;
    if (url.includes('/corporate')) return 'corporate';
    if (url.includes('/staff')) return 'staff';
    if (url.includes('/alma')) return 'alma';
    return '';
  }

  private buildRoute(): string {
    const prefix = this.getAccountPrefix();
    return prefix
      ? `/${prefix}/booking-trip/esim/list`
      : '/booking-trip/esim/list';
  }

  async onSubmit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.esimSearchForm.markAllAsTouched();

    const destinationId = Number(this.esimSearchForm.get('country')?.value);
    const travelersById = new Map(
      this.travelers().map((item) => [String(item.id), item]),
    );
    const selectedTravelers = this.selectedTravelerIds()
      .map((id) => travelersById.get(id))
      .filter((item): item is EsimTraveler => !!item);

    if (
      this.esimSearchForm.invalid ||
      !Number.isFinite(destinationId) ||
      destinationId <= 0 ||
      !selectedTravelers.length
    ) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    this.isSubmitting.set(true);

    try {
      const travelers = selectedTravelers.map((traveler) => ({
        traveler_type: traveler.type,
        traveler_id: traveler.id,
      }));

      this.stateService.setSearchContext({
        travelers,
        destination_id: destinationId,
      });

      await this.router.navigate([this.buildRoute()]);
    } catch (error) {
      console.error('Navigation failed:', error);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private selectedTravelerIds(): string[] {
    const value = this.esimSearchForm.get('bookingFor')?.value;
    if (!Array.isArray(value)) {
      return value ? [String(value)] : [];
    }
    return value.map((id) => String(id)).filter((id) => id.length > 0);
  }

  private showError(messageKey: string): void {
    const fullKey = `ERRORS.${messageKey}`;
    this.translateService
      .get(fullKey)
      .pipe(take(1))
      .subscribe((msg) => {
        this.toastr.error(msg, '', { timeOut: 4000 });
      });
  }
}

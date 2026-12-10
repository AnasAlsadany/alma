import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { map, startWith } from 'rxjs';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { BookingStateService } from '../../../../flight-bookings/services/state/booking.state';
import { VisaSearchFacade, VisaSearchStore } from '../../../services';
import {
  formatDateForSearchBar,
  mapVisaBookingFor,
  normalizeTravelerIds,
  toISODateString,
} from '../../../utils/visa-search.utils';
import type { VisaSearchTraveler } from '../../../services/models/visa-search.models';

@Component({
  selector: 'app-searchbar-visa-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-visa-list.component.html',
  styleUrl: './searchbar-visa-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarVisaListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly searchFacade = inject(VisaSearchFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly bookingState = inject(BookingStateService);
  private readonly translate = inject(TranslateService);

  /** Past dates are disabled in the date pickers (today remains selectable). */
  readonly todayDate = signal((() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  })());

  readonly visaSearchForm = this.fb.group({
    entryType: ['single', Validators.required],
    destination: [''],
    visaType: [''],
    departureDate: [null as Date | string | null, Validators.required],
    returnDate: [null as Date | string | null, Validators.required],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  readonly returnMinDate = toSignal(
    this.visaSearchForm.controls.departureDate.valueChanges.pipe(
      startWith(this.visaSearchForm.controls.departureDate.value),
      map((departure) => {
        const today = this.todayDate();
        if (!departure) return today;
        const date = departure instanceof Date ? departure : new Date(departure);
        if (Number.isNaN(date.getTime())) return today;
        const normalized = new Date(date);
        normalized.setHours(0, 0, 0, 0);
        return normalized > today ? normalized : today;
      }),
    ),
    { initialValue: this.todayDate() },
  );

  readonly entryTypeSelectOptions = computed<SelectOption[]>(() => {
    const values = this.searchFacade.entryTypeValues();
    const options = values.length
      ? values
      : (['single', 'multi'] as const);

    return options.map((value) => ({
      value,
      label: this.translate.instant(
        value === 'multi'
          ? 'HOME_SEARCH.VISAS.MULTI_ENTRY'
          : 'HOME_SEARCH.VISAS.SINGLE_ENTRY',
      ),
    }));
  });

  readonly destinationOptions = computed<SelectOption[]>(() =>
    this.searchFacade.locations().map((location) => ({
      value: String(location.location_id ?? location.id),
      label: location.name,
    })),
  );

  readonly visaTypeOptions = computed<SelectOption[]>(() =>
    this.searchFacade.visaTypes().map((item) => ({
      value: item.value,
      label: item.label,
    })),
  );

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.searchFacade.bookableTravelers().map((traveler) => ({
      value: traveler.id.toString(),
      label: traveler.name,
    })),
  );

  constructor() {
    effect(() => {
      const state = this.searchStore.state();
      this.visaSearchForm.patchValue(
        {
          entryType: state.entryType,
          destination: state.locationId != null ? String(state.locationId) : '',
          visaType: state.visaType ?? '',
          departureDate: state.departureDate,
          returnDate: state.returnDate,
          bookingFor: state.travelers.map((traveler) => String(traveler.traveler_id)),
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    if (!this.searchFacade.locations().length) {
      this.searchFacade.loadMeta();
    }
    if (!this.searchFacade.travelers().length) {
      this.searchFacade.loadTravelers(this.searchStore.bookingFor());
    }
  }

  onSubmit(): void {
    this.visaSearchForm.markAllAsTouched();
    if (this.visaSearchForm.invalid) return;

    const formValue = this.visaSearchForm.getRawValue();
    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    const selectedTravelers = this.searchFacade
      .bookableTravelers()
      .filter((traveler) =>
        bookingForIds.some((id) => String(id) === String(traveler.id)),
      );

    if (!selectedTravelers.length) return;

    const departureDate = toISODateString(formValue.departureDate);
    const returnDate = toISODateString(formValue.returnDate);
    if (!departureDate || !returnDate) return;

    const travelers: VisaSearchTraveler[] = selectedTravelers.map((traveler) => ({
      traveler_type:
        traveler.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: Number(traveler.id),
    }));

    const locationId = formValue.destination
      ? Number(formValue.destination)
      : null;
    const location = this.searchFacade
      .locations()
      .find(
        (item) =>
          String(item.location_id ?? item.id) === String(formValue.destination),
      );

    this.searchStore.updateState({
      bookingFor: mapVisaBookingFor(this.bookingState.bookingType()),
      travelers,
      departureDate,
      returnDate,
      entryType: (formValue.entryType as 'single' | 'multi') || 'single',
      visaType: formValue.visaType || null,
      locationId: locationId && !Number.isNaN(locationId) ? locationId : null,
      locationName: location?.name ?? null,
      page: 1,
    });
  }

  getFormattedDate(controlName: string): string {
    return formatDateForSearchBar(this.visaSearchForm.get(controlName)?.value);
  }

  getDestinationLabel(): string {
    const value = this.visaSearchForm.get('destination')?.value;
    if (!value) return '';
    const location = this.searchFacade
      .locations()
      .find((item) => String(item.location_id ?? item.id) === String(value));
    return location?.name || '';
  }

  getVisaTypeLabel(): string {
    const value = this.visaSearchForm.get('visaType')?.value;
    if (!value) return '';
    return (
      this.visaTypeOptions().find((option) => option.value === value)?.label ||
      String(value)
    );
  }

  getEntryTypeLabel(): string {
    const value = this.visaSearchForm.get('entryType')?.value;
    if (!value) return '';
    return (
      this.entryTypeSelectOptions().find((option) => option.value === value)
        ?.label || String(value)
    );
  }

  hasTravelerSelection(): boolean {
    return normalizeTravelerIds(this.visaSearchForm.get('bookingFor')?.value).length > 0;
  }

  getSelectedTravelerLabel(): string {
    const ids = normalizeTravelerIds(this.visaSearchForm.get('bookingFor')?.value);
    if (!ids.length) return '';
    const travelers = this.searchFacade.bookableTravelers();
    const first = travelers.find((traveler) => String(traveler.id) === String(ids[0]));
    const firstLabel = first?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }
}

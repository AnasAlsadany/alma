import {
  Component,
  inject,
  ChangeDetectionStrategy,
  effect,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  CruiseLocation,
  CruiseSearchFacade,
  CruiseSearchStore,
  CruiseTraveler,
} from '../../../../services';
import {
  formatDateForSearchBar,
  normalizeTravelerIds,
  toISODateString,
} from '../../../../../hotel-booking/utils/hotel-search.utils';
import { travelerIdsRequiredValidator } from '../../../../validators/cruise-search.validators';

@Component({
  selector: 'app-searchbar-cruise-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-cruise-list.component.html',
  styleUrl: './searchbar-cruise-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarCruiseListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly searchFacade = inject(CruiseSearchFacade);
  private readonly searchStore = inject(CruiseSearchStore);
  readonly isLoading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly locations = this.searchFacade.locations;
  readonly travelers = computed(() => this.searchFacade.bookableTravelers());

  readonly locationOptions = computed<SelectOption[]>(() =>
    this.locations().map((loc) => ({
      value: loc.id,
      label: this.formatLocationLabel(loc),
    })),
  );

  readonly travelerOptions = computed<SelectOption[]>(() =>
    this.travelers().map((t: CruiseTraveler) => ({
      value: t.id,
      label: t.name,
    })),
  );

  readonly cruiseSearchForm = this.fb.group({
    traveler: this.fb.control<(string | number)[]>([], [travelerIdsRequiredValidator]),
    from: ['', Validators.required],
    to: ['', Validators.required],
    departureDate: ['', Validators.required],
    returnDate: ['', Validators.required],
  });

  constructor() {
    effect(() => {
      if (this.searchFacade.initialDataReady()) {
        this.isLoading.set(false);
      }
      if (this.searchFacade.locationsError() || this.searchFacade.travelersError()) {
        this.error.set('Failed to load data. Please try again.');
      }
    });

    effect(() => {
      const criteria = this.searchStore.searchCriteria();
      const travelerIds = this.searchStore.travelerIds();
      if (!criteria) return;

      const travelerValue = travelerIds?.length
        ? travelerIds.map((id) => (typeof id === 'number' ? id : String(id)))
        : [];

      this.cruiseSearchForm.patchValue(
        {
          from: criteria.from_location_id ? String(criteria.from_location_id) : '',
          to: criteria.to_location_id ? String(criteria.to_location_id) : '',
          departureDate: criteria.departure_date ?? '',
          returnDate: criteria.return_date ?? '',
          traveler: travelerValue,
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    if (this.searchFacade.initialDataReady()) {
      this.isLoading.set(false);
      return;
    }

    this.searchFacade.loadInitialData();
  }

  onRetry(): void {
    this.loadInitialData();
  }

  onSubmit(): void {
    if (this.cruiseSearchForm.invalid) {
      this.cruiseSearchForm.markAllAsTouched();
      return;
    }

    const formValue = this.cruiseSearchForm.getRawValue();
    const departureDateStr = toISODateString(formValue.departureDate);
    const returnDateStr = toISODateString(formValue.returnDate);
    if (!departureDateStr || !returnDateStr) {
      return;
    }

    const fromLoc = this.findLocation(String(formValue.from ?? ''));
    const toLoc = this.findLocation(String(formValue.to ?? ''));
    if (!fromLoc || !toLoc) {
      return;
    }

    const travelerIds = normalizeTravelerIds(formValue.traveler).map((id) =>
      typeof id === 'number' ? id : isNaN(Number(id)) ? id : Number(id),
    );

    this.searchStore.updateState({
      fromLocationId: fromLoc.id,
      fromCity: fromLoc.city ?? null,
      fromCountry: fromLoc.country ?? null,
      toLocationId: toLoc.id,
      toCity: toLoc.city ?? null,
      toCountry: toLoc.country ?? null,
      departureDate: departureDateStr,
      returnDate: returnDateStr,
      travelerIds,
      page: 1,
    });
  }

  hasTravelerSelection(): boolean {
    const val = this.cruiseSearchForm.get('traveler')?.value;
    return normalizeTravelerIds(val).length > 0;
  }

  getSelectedTravelerLabel(): string {
    const val = this.cruiseSearchForm.get('traveler')?.value;
    const ids = normalizeTravelerIds(val);
    if (!ids.length) return 'Select Traveler';

    const firstOpt = this.travelerOptions().find(
      (opt) => String(opt.value) === String(ids[0]),
    );
    const firstLabel = firstOpt?.label ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getFormattedDate(controlName: string): string {
    const val = this.cruiseSearchForm.get(controlName)?.value;
    return formatDateForSearchBar(val);
  }

  getSelectedLocationLabel(controlName: 'from' | 'to'): string {
    const locationId = this.cruiseSearchForm.get(controlName)?.value;
    if (!locationId) return controlName === 'from' ? 'Select From' : 'Select To';
    const opt = this.locationOptions().find(
      (o) => String(o.value) === String(locationId),
    );
    return opt?.label ?? (controlName === 'from' ? 'Select From' : 'Select To');
  }

  private findLocation(id: string): CruiseLocation | undefined {
    if (!id) return undefined;
    return this.locations().find((l) => String(l.id) === id);
  }

  private formatLocationLabel(loc: CruiseLocation): string {
    const parts = [loc.name, loc.city, loc.country, loc.code].filter(Boolean);
    return [...new Set(parts)].join(' · ');
  }
}

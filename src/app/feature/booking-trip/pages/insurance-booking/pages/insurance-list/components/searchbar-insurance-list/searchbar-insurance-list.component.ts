import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { BookingStateService } from '../../../../../flight-bookings/services/state/booking.state';
import { InsuranceSearchFacade, InsuranceSearchStore } from '../../../../services';
import {
  formatDateForDisplay,
  mapInsuranceBookingFor,
  mapTravelersToRefs,
  normalizeTravelerIds,
  toISODateString,
} from '../../../../utils/insurance-search.utils';

@Component({
  selector: 'app-searchbar-insurance-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-insurance-list.component.html',
  styleUrl: './searchbar-insurance-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarInsuranceListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly searchFacade = inject(InsuranceSearchFacade);
  private readonly bookingState = inject(BookingStateService);

  readonly searchForm = this.fb.group({
    destination: [''],
    startDate: [null as Date | string | null],
    endDate: [null as Date | string | null],
    travelers: [[] as (string | number)[]],
  });

  readonly destinationOptions = computed<SelectOption[]>(() =>
    this.searchFacade.destinations().map((destination) => ({
      value: String(destination.id),
      label: destination.label || destination.name,
    })),
  );

  readonly travelerOptions = computed<SelectOption[]>(() =>
    this.searchFacade.bookableTravelers().map((traveler) => ({
      value: String(traveler.id),
      label: traveler.displayName || traveler.name,
    })),
  );

  constructor() {
    // Re-sync when store state or async options become available (like hotel list searchbar).
    effect(() => {
      const state = this.searchStore.state();
      // Track option lists so the select re-resolves labels after meta/travelers load.
      this.searchFacade.destinations();
      this.searchFacade.travelers();

      this.searchForm.patchValue(
        {
          destination: state.destinationId ? String(state.destinationId) : '',
          startDate: state.startDate,
          endDate: state.endDate,
          travelers: state.travelers.map((traveler) => String(traveler.traveler_id)),
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    if (!this.searchFacade.destinations().length) {
      this.searchFacade.loadInitialData();
    }
  }

  onSubmit(): void {
    if (this.searchForm.invalid) return;
    const value = this.searchForm.getRawValue();
    const destination = this.searchFacade
      .destinations()
      .find((item) => String(item.id) === String(value.destination));
    if (!destination) return;

    const travelerIds = normalizeTravelerIds(value.travelers).filter(
      (id): id is string | number => id != null && id !== '',
    );
    this.searchStore.updateState({
      destinationId: destination.id,
      destinationName: destination.name,
      destinationLabel: destination.label || destination.name,
      startDate: toISODateString(value.startDate),
      endDate: toISODateString(value.endDate),
      travelers: mapTravelersToRefs(travelerIds, this.searchFacade.travelers()),
      bookingFor: mapInsuranceBookingFor(this.bookingState.bookingType()),
      page: 1,
    });
  }

  formatDisplayDate(value: Date | string | null | undefined): string {
    return formatDateForDisplay(value);
  }

  getSelectedDestinationLabel(): string {
    const destinationId = this.searchForm.get('destination')?.value;
    if (!destinationId) {
      return this.searchStore.state().destinationLabel
        || this.searchStore.state().destinationName
        || '';
    }
    const option = this.destinationOptions().find(
      (item) => String(item.value) === String(destinationId),
    );
    return (
      option?.label ||
      this.searchStore.state().destinationLabel ||
      this.searchStore.state().destinationName ||
      ''
    );
  }

  hasTravelerSelection(): boolean {
    return normalizeTravelerIds(this.searchForm.get('travelers')?.value).length > 0;
  }

  getSelectedTravelerLabel(): string {
    const ids = normalizeTravelerIds(this.searchForm.get('travelers')?.value);
    if (!ids.length) return '';

    const firstOpt = this.travelerOptions().find(
      (option) => String(option.value) === String(ids[0]),
    );
    const firstLabel =
      firstOpt?.label ||
      this.searchFacade
        .travelers()
        .find((traveler) => String(traveler.id) === String(ids[0]))?.name ||
      String(ids[0]);

    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }
}

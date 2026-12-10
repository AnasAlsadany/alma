import {
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
  computed,
  signal,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TranslateModule } from '@ngx-translate/core';
import { FlightsOptionsFacade } from '../../../services/state/flights-options.facade';
import { FlightsSearchFacade } from '../../../services/state/flights-search.facade';
import { FlightSearchCriteria } from '../../../services/models/flight-search.model';
import {
  formatDateFull,
  formatDateISO,
  formatDateDay,
  resolveTrainReturnMinDate,
} from '../../../../trains-booking/utils/helpers/train-format.util';

@Component({
  selector: 'app-searchbar-list-flights',
  standalone: true,
  imports: [FormsModule, TranslateModule, SelectInputComponent, CustomDatePickerComponent],
  templateUrl: './searchbar-list-flights.component.html',
  styleUrls: ['./searchbar-list-flights.component.css'],
})
export class SearchbarListFlightsComponent implements OnInit, OnChanges {
  private readonly optionsFacade = inject(FlightsOptionsFacade);
  private readonly searchFacade = inject(FlightsSearchFacade);

  /** When set (e.g. parent browse mode), keeps trip type in sync without committing a search. */
  @Input() layoutSearchType: FlightSearchCriteria['search_type'] | null = null;

  search_type: FlightSearchCriteria['search_type'] = 'one_way';
  from_city_id: number | null = null;
  to_city_id: number | null = null;
  departure_date = '';
  return_date: string | null = null;
  travelClass: FlightSearchCriteria['class'] = 'economy';

  @Output() search = new EventEmitter<FlightSearchCriteria>();
  @Output() browseSearchTypeChange = new EventEmitter<FlightSearchCriteria['search_type']>();

  readonly tripTypeOptions = computed<SelectOption[]>(() =>
    this.optionsFacade.tripTypes().map(t => ({ value: t.value, label: t.label.toLowerCase() })),
  );

  readonly airportOptions = this.optionsFacade.airportOptions;
  readonly classOptions = this.optionsFacade.classOptions;

  readonly todayDate = signal(new Date());
  private readonly departureDateRef = signal<string>('');

  readonly returnMinDate = computed(() =>
    resolveTrainReturnMinDate(this.departureDateRef(), this.todayDate()),
  );

  ngOnInit(): void {
    if (this.optionsFacade.airports().length === 0) {
      this.optionsFacade.loadOptions();
    }
    this.applyCriteriaFromFacade();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['layoutSearchType'] && this.layoutSearchType != null) {
      this.search_type = this.layoutSearchType;
    }
  }

  swap(): void {
    const temp = this.from_city_id;
    this.from_city_id = this.to_city_id;
    this.to_city_id = temp;
  }

  onSearchClick(): void {
    this.emitSearch();
  }

  onFieldChange(field: string, value: unknown): void {
    let normalized: string | number | null = null;
    if (Array.isArray(value)) {
      normalized = value[0] ?? null;
    } else if (value instanceof Date) {
      normalized = formatDateISO(value);
    } else {
      normalized = value as string | number | null;
    }

    if (field === 'travelClass') {
      this.travelClass = normalized as FlightSearchCriteria['class'];
    } else {
      (this as Record<string, unknown>)[field] = normalized;
    }
    if (field === 'departure_date') {
      this.departureDateRef.set(String(normalized ?? ''));
    }
    if (field === 'search_type') {
      this.browseSearchTypeChange.emit(this.search_type);
    }
  }

  private applyCriteriaFromFacade(): void {
    const criteria = this.searchFacade.criteria();
    if (criteria) {
      this.search_type = this.layoutSearchType ?? criteria.search_type;
      this.from_city_id = criteria.from_city_id;
      this.to_city_id = criteria.to_city_id;
      this.departure_date = criteria.departure_date;
      this.departureDateRef.set(criteria.departure_date ?? '');
      this.return_date = criteria.return_date || null;
      this.travelClass = criteria.class;
    } else if (this.layoutSearchType != null) {
      this.search_type = this.layoutSearchType;
    }
    this.departureDateRef.set(this.departure_date ?? '');
  }

  getFormattedDateFull(value: string | Date | null): string {
    return formatDateFull(value);
  }

  getDateSubtext(value: string | Date | null): string {
    return formatDateDay(value);
  }

  getAirportDetail(cityId: number | null): string {
    return this.optionsFacade.getCityNameById(cityId);
  }

  getTripTypeLabel(): string {
    return this.tripTypeOptions().find(o => o.value === this.search_type)?.label || this.search_type;
  }

  getClassLabel(): string {
    return this.classOptions().find(o => o.value === this.travelClass)?.label || this.travelClass;
  }

  private emitSearch(): void {
    const current = this.searchFacade.criteria();
    const criteria: FlightSearchCriteria = {
      search_type: this.search_type,
      from_city_id: this.from_city_id,
      to_city_id: this.to_city_id,
      departure_date: this.departure_date,
      class: this.travelClass,
      booking_for: current?.booking_for,
      travelers: current?.travelers,
    };
    if (this.return_date) {
      criteria.return_date = this.return_date;
    }

    this.search.emit(criteria);
  }
}

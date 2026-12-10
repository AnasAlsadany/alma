import { Component, EventEmitter, Output, inject, computed, OnInit, signal, effect } from '@angular/core';
import { FormsModule, FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TranslateModule } from '@ngx-translate/core';
import { FlightsOptionsFacade } from '../../../services/state/flights-options.facade';
import { FlightsSearchFacade } from '../../../services/state/flights-search.facade';
import { FlightSearchCriteria } from '../../../services/models/flight-search.model';
import { formatDateFull, formatDateISO } from '../../../../trains-booking/utils/helpers/train-format.util';

@Component({
  selector: 'app-searchbar-multi-city',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, TranslateModule, SelectInputComponent, CustomDatePickerComponent],
  templateUrl: './searchbar-multi-city.component.html',
  styleUrl: './searchbar-multi-city.component.css',
})
export class SearchbarMultiCityComponent implements OnInit {
  private readonly optionsFacade = inject(FlightsOptionsFacade);
  private readonly searchFacade = inject(FlightsSearchFacade);
  private readonly fb = inject(FormBuilder);
  private isSyncing = false;

  search_type: FlightSearchCriteria['search_type'] = 'multi_city';
  travelClass: FlightSearchCriteria['class'] = 'economy';
  showSegmentsDropdown = signal(false);

  segmentsForm = this.fb.group({
    segments: this.fb.array([]),
  });

  @Output() search = new EventEmitter<FlightSearchCriteria>();

  readonly tripTypeOptions = computed<SelectOption[]>(() =>
    this.optionsFacade.tripTypes().map(t => ({ value: t.value, label: t.label })),
  );

  readonly classOptions = this.optionsFacade.classOptions;
  readonly airportOptions = this.optionsFacade.airportOptions;
  readonly todayDate = signal(new Date());

  get segments(): FormArray {
    return this.segmentsForm.get('segments') as FormArray;
  }

  constructor() {
    effect(() => {
      const criteria = this.searchFacade.criteria();
      if (!this.isSyncing) {
        this.syncWithCriteria(criteria);
      }
    });
  }

  ngOnInit(): void {
    if (this.optionsFacade.airports().length === 0) {
      this.optionsFacade.loadOptions();
    }
    this.syncWithCriteria(this.searchFacade.criteria());
  }

  toggleSegmentsDropdown(): void {
    this.showSegmentsDropdown.update(v => !v);
  }

  addSegment(fromId: number | null = null, toId: number | null = null, date = ''): void {
    this.segments.push(this.fb.group({
      from_city_id: [fromId],
      to_city_id: [toId],
      departure_date: [date],
    }));
  }

  removeSegment(index: number): void {
    if (this.segments.length > 1 && index >= 0 && index < this.segments.length) {
      this.segments.removeAt(index);
    }
  }

  swapSegmentCities(index: number): void {
    const seg = this.segments.at(index) as FormGroup;
    const from = seg.get('from_city_id')?.value;
    const to = seg.get('to_city_id')?.value;
    seg.patchValue({ from_city_id: to, to_city_id: from });
  }

  onSegmentFieldChange(index: number, field: string, value: unknown): void {
    const seg = this.segments.at(index) as FormGroup;
    let normalized: string | number | null;
    if (Array.isArray(value)) {
      normalized = value[0] ?? null;
    } else if (value instanceof Date) {
      normalized = formatDateISO(value);
    } else {
      normalized = value as string | number | null;
    }
    seg.patchValue({ [field]: normalized });
  }

  onFieldChange(field: string, value: unknown): void {
    const normalized = Array.isArray(value) ? value[0] : value;
    if (field === 'travelClass') {
      this.travelClass = String(normalized) as FlightSearchCriteria['class'];
    } else {
      (this as Record<string, unknown>)[field] = normalized;
    }
  }

  onSearchClick(): void {
    this.emitSearch();
  }

  getRouteSummary(): string {
    const parts: string[] = [];
    this.segments.controls.forEach((ctrl, i) => {
      const s = ctrl.value;
      const from = this.optionsFacade.getCityNameById(s.from_city_id);
      const to = this.optionsFacade.getCityNameById(s.to_city_id);
      if (from && to) {
        parts.push(i === 0 ? `${from} to ${to}` : `Via ${to}`);
      }
    });
    return parts.join(' ');
  }

  getSegmentCityName(index: number, field: 'from_city_id' | 'to_city_id'): string {
    return this.optionsFacade.getCityNameById(this.segments.at(index)?.get(field)?.value);
  }

  getFormattedDateFull(value: string | Date | null): string {
    return formatDateFull(value);
  }

  getTripTypeLabel(): string {
    return this.tripTypeOptions().find(o => o.value === this.search_type)?.label || this.search_type;
  }

  getClassLabel(): string {
    return this.classOptions().find(o => o.value === this.travelClass)?.label || this.travelClass;
  }

  private syncWithCriteria(criteria: FlightSearchCriteria | null): void {
    if (criteria?.search_type === 'multi_city') {
      this.search_type = criteria.search_type;
      this.travelClass = criteria.class;

      const all: Array<{ from_city_id: number | null; to_city_id: number | null; departure_date: string }> = [];
      if (criteria.from_city_id && criteria.to_city_id && criteria.departure_date) {
        all.push({
          from_city_id: criteria.from_city_id,
          to_city_id: criteria.to_city_id,
          departure_date: criteria.departure_date,
        });
      }
      (criteria.segments ?? []).forEach(s =>
        all.push({
          from_city_id: s.from_city_id,
          to_city_id: s.to_city_id,
          departure_date: s.departure_date,
        }),
      );

      this.applySegmentRows(all);
    } else if (
      criteria?.from_city_id &&
      criteria.to_city_id &&
      criteria.departure_date
    ) {
      /** Prefill first leg from a one-way / round-trip search while the multi-city bar is shown. */
      this.travelClass = criteria.class;
      this.applySegmentRows([
        {
          from_city_id: criteria.from_city_id,
          to_city_id: criteria.to_city_id,
          departure_date: criteria.departure_date,
        },
      ]);
    } else if (this.segments.length === 0) {
      this.addSegment();
    }
  }

  private applySegmentRows(
    all: Array<{ from_city_id: number | null; to_city_id: number | null; departure_date: string }>,
  ): void {
    const curr = this.segments.value;
    const needsUpdate =
      curr.length !== all.length ||
      all.some(
        (seg, i) =>
          !curr[i] ||
          curr[i].from_city_id !== seg.from_city_id ||
          curr[i].to_city_id !== seg.to_city_id ||
          curr[i].departure_date !== seg.departure_date,
      );

    if (needsUpdate) {
      this.isSyncing = true;
      while (this.segments.length > 0) {
        this.segments.removeAt(0);
      }
      (all.length > 0 ? all : [{ from_city_id: null, to_city_id: null, departure_date: '' }]).forEach(s =>
        this.addSegment(s.from_city_id, s.to_city_id, s.departure_date),
      );
      this.isSyncing = false;
    }
  }

  private emitSearch(): void {
    if (this.isSyncing) {
      return;
    }

    const segs = this.segments.value;
    const first = segs[0];
    if (!first?.from_city_id || !first?.to_city_id || !first?.departure_date) {
      return;
    }

    const remaining = segs
      .slice(1)
      .filter((s: Record<string, unknown>) => s['from_city_id'] && s['to_city_id'] && s['departure_date'])
      .map((s: Record<string, unknown>) => ({
        from_city_id: Number(s['from_city_id']),
        to_city_id: Number(s['to_city_id']),
        departure_date: s['departure_date'] as string,
      }));

    const current = this.searchFacade.criteria();
    const criteria: FlightSearchCriteria = {
      search_type: 'multi_city',
      from_city_id: Number(first.from_city_id),
      to_city_id: Number(first.to_city_id),
      departure_date: first.departure_date,
      class: this.travelClass,
      segments: remaining,
      booking_for: current?.booking_for,
      travelers: current?.travelers,
    };

    this.search.emit(criteria);
  }
}

import { Component, computed, output, signal, inject, effect, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { TrainOptionsFacade } from '../../services/state/train-options.facade';
import {
  TrainSearchFilters,
  TrainSortBy,
  TrainTimeRangeKey,
  TrainFareType,
  TrainOperator
} from '../../services/models/train.model';

export type FilterSection = 'filters' | 'price' | 'timings' | 'operators' | 'stops' | 'fareType' | 'policy';

@Component({
  selector: 'app-filters-sidebar-trains-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, SelectInputComponent],
  templateUrl: './filters-sidebar-trains-list.component.html',
  styleUrl: './filters-sidebar-trains-list.component.css'
})
export class FiltersSidebarTrainsListComponent {
  private readonly optionsFacade = inject(TrainOptionsFacade);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly filtersChanged = output<TrainSearchFilters>();

  readonly expanded = signal<Record<FilterSection, boolean>>({
    filters: true,
    price: true,
    timings: true,
    operators: true,
    stops: true,
    fareType: false,
    policy: false
  });

  readonly searchQuery = signal('');
  readonly sortBy = signal<TrainSortBy | ''>('');
  readonly priceMax = signal<number | null>(null);
  readonly departureTimeRange = signal<TrainTimeRangeKey | null>(null);
  readonly arrivalTimeRange = signal<TrainTimeRangeKey | null>(null);
  readonly fareType = signal<TrainFareType | ''>('');
  readonly selectedStop = signal<'0' | '1' | '2' | '2+' | ''>('');
  readonly refundableOnly = signal(false);
  readonly inPolicyOnly = signal(false);
  readonly baggageIncluded = signal(false);
  readonly selectedOperatorIds = signal<Set<number>>(new Set());
  readonly viewAllOperators = signal(false);
  private readonly langTick = signal(0);
  readonly isRtl = computed(() => {
    this.langTick();
    const lang = (this.translate.currentLang || this.translate.getDefaultLang() || 'en').toLowerCase();
    return lang.startsWith('ar');
  });

  readonly sortOptions = computed<SelectOption[]>(() => {
    const opts = this.optionsFacade.filterOptions()?.sort_options ?? [];
    return opts.map(o => ({ value: o.value, label: o.label }));
  });

  readonly operatorsList = computed<TrainOperator[]>(() =>
    this.optionsFacade.filterOptions()?.operators ?? []
  );

  readonly visibleOperators = computed(() => {
    const list = this.operatorsList();
    return this.viewAllOperators() ? list : list.slice(0, 3);
  });

  readonly stopOptions = computed(() =>
    this.optionsFacade.filterOptions()?.stops ?? []
  );

  readonly fareTypeOptions = computed(() =>
    this.optionsFacade.filterOptions()?.fare_types ?? []
  );

  readonly priceRange = computed(() =>
    this.optionsFacade.filterOptions()?.price_range ?? { min: 0, max: 5000, currency: 'SAR' }
  );

  readonly effectivePrice = computed(() => this.priceMax() ?? this.priceRange().max);

  constructor() {
    effect(() => {
      const range = this.priceRange();
      if (this.priceMax() === null && range.max > 0) {
        this.priceMax.set(range.max);
      }
    });

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.langTick.update((value) => value + 1));
  }

  toggle(section: FilterSection): void {
    this.expanded.update(prev => ({ ...prev, [section]: !prev[section] }));
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.sortBy.set('');
    this.priceMax.set(null);
    this.departureTimeRange.set(null);
    this.arrivalTimeRange.set(null);
    this.fareType.set('');
    this.selectedStop.set('');
    this.refundableOnly.set(false);
    this.inPolicyOnly.set(false);
    this.baggageIncluded.set(false);
    this.selectedOperatorIds.set(new Set());
    this.emitFilters();
  }

  onSortChange(value: string | number | (string | number)[]): void {
    const v = Array.isArray(value) ? value[0] : value;
    this.sortBy.set((v as TrainSortBy) || '');
    this.emitFilters();
  }

  onPriceChange(value: string | number): void {
    this.priceMax.set(Number(value));
    this.emitFilters();
  }

  selectDepartureTime(key: TrainTimeRangeKey): void {
    this.departureTimeRange.update(current => current === key ? null : key);
    this.emitFilters();
  }

  selectArrivalTime(key: TrainTimeRangeKey): void {
    this.arrivalTimeRange.update(current => current === key ? null : key);
    this.emitFilters();
  }

  onOperatorToggle(id: number, checked: boolean): void {
    this.selectedOperatorIds.update(set => {
      const next = new Set(set);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
    this.emitFilters();
  }

  isOperatorChecked(id: number): boolean {
    return this.selectedOperatorIds().has(id);
  }

  selectAllOperators(): void {
    this.selectedOperatorIds.set(new Set(this.operatorsList().map(o => o.id)));
    this.emitFilters();
  }

  clearOperators(): void {
    this.selectedOperatorIds.set(new Set());
    this.emitFilters();
  }

  toggleViewMoreOperators(): void {
    this.viewAllOperators.update(v => !v);
  }

  onStopSelect(stopValue: string): void {
    this.selectedStop.update(current =>
      current === stopValue ? '' : stopValue as '0' | '1' | '2' | '2+'
    );
    this.emitFilters();
  }

  onFareTypeChange(value: string | number | (string | number)[]): void {
    const v = Array.isArray(value) ? value[0] : value;
    this.fareType.set((v as TrainFareType) || '');
    this.emitFilters();
  }

  onRefundableChange(checked: boolean): void {
    this.refundableOnly.set(checked);
    this.emitFilters();
  }

  onPolicyChange(checked: boolean): void {
    this.inPolicyOnly.set(checked);
    this.emitFilters();
  }

  onBaggageChange(checked: boolean): void {
    this.baggageIncluded.set(checked);
    this.emitFilters();
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
  }

  private emitFilters(): void {
    const filters: TrainSearchFilters = {};

    const sort = this.sortBy();
    if (sort) filters.sort_by = sort;

    const ops = this.selectedOperatorIds();
    if (ops.size > 0) filters.operators = [...ops];

    const range = this.priceRange();
    const price = this.effectivePrice();
    if (price < range.max) filters.price_max = price;

    const depTime = this.departureTimeRange();
    if (depTime) filters.departure_time_range = depTime;

    const arrTime = this.arrivalTimeRange();
    if (arrTime) filters.arrival_time_range = arrTime;

    const fare = this.fareType();
    if (fare) filters.fare_type = fare;

    const stop = this.selectedStop();
    if (stop) filters.stops = stop as TrainSearchFilters['stops'];

    if (this.refundableOnly()) filters.refundable_only = true;
    if (this.inPolicyOnly()) filters.in_policy_only = true;
    if (this.baggageIncluded()) filters.check_in_baggage_included = true;

    this.filtersChanged.emit(filters);
  }
}

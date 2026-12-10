import { Component, signal, inject, effect, DoCheck } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { CruiseFiltersStore, CruiseSearchStore } from '../../../../services';

interface FilterItem {
  id: string | number;
  name: string;
  checked: boolean;
}

@Component({
  selector: 'app-filters-sidebar-cruise-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './filters-sidebar-cruise-list.component.html',
  styleUrl: './filters-sidebar-cruise-list.component.css',
})
export class FiltersSidebarCruiseListComponent implements DoCheck {
  private readonly filtersStore = inject(CruiseFiltersStore);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly translate = inject(TranslateService);

  readonly loading = this.filtersStore.loading;
  readonly error = this.filtersStore.error;

  expanded = signal<Record<string, boolean>>({
    source: true,
    cruiseLine: true,
    duration: false,
    price: false,
  });

  sources: FilterItem[] = [];
  cruiseLines: FilterItem[] = [];
  durations: FilterItem[] = [];

  selectedSortBy = '';
  price = signal(0);
  priceMin = signal(0);
  priceMax = signal(0);
  priceCurrency = signal('SAR');

  showMoreCruiseLines = signal(false);

  private _prevFilterHash = '';

  get sortOptions(): SelectOption[] {
    const filters = this.filtersStore.availableFilters();
    if (filters?.sort_options.length) {
      return filters.sort_options.map((o) => ({
        value: o.key,
        label: o.label,
      }));
    }
    return [];
  }

  get visibleCruiseLines(): FilterItem[] {
    const lines = this.cruiseLines;
    return this.showMoreCruiseLines() ? lines : lines.slice(0, 5);
  }

  constructor() {
    effect(() => {
      const filters = this.filtersStore.availableFilters();
      if (!filters) return;

      this.sources = filters.sources.map((s) => ({
        id: s.id,
        name: s.label,
        checked: false,
      }));

      this.cruiseLines = filters.cruise_lines.map((line) => ({
        id: line.id,
        name: line.name,
        checked: false,
      }));

      this.durations = filters.duration_options.map((nights) => ({
        id: nights,
        name: this.formatDurationLabel(nights),
        checked: false,
      }));

      const { min, max } = filters.price_range;
      if (max > min) {
        this.priceMin.set(min);
        this.priceMax.set(max);
        if (!this.price() || this.price() > max || this.price() < min) {
          this.price.set(max);
        }
      }

      const defaultSort = filters.sort_options[0]?.key;
      if (defaultSort && !this.selectedSortBy) {
        this.selectedSortBy = defaultSort;
      }

      this._prevFilterHash = this._buildFilterHash();
    });
  }

  ngDoCheck(): void {
    if (!this.filtersStore.filtersMetaReady()) return;

    const hash = this._buildFilterHash();
    if (hash === this._prevFilterHash) return;
    const hadPrevious = this._prevFilterHash !== '';
    this._prevFilterHash = hash;
    if (hadPrevious) {
      this.searchStore.setPage(1);
    }
    this._syncToStore();
  }

  toggle(section: string): void {
    this.expanded.update((prev) => ({ ...prev, [section]: !prev[section] }));
  }

  selectAll(section: string): void {
    if (section === 'cruiseLine') {
      this.cruiseLines.forEach((line) => (line.checked = true));
    }
  }

  selectNone(section: string): void {
    if (section === 'cruiseLine') {
      this.cruiseLines.forEach((line) => (line.checked = false));
    }
  }

  toggleViewMoreCruiseLines(): void {
    this.showMoreCruiseLines.update((v) => !v);
  }

  resetFilters(): void {
    const defaultSort = this.filtersStore.availableFilters()?.sort_options[0]?.key ?? '';
    this.selectedSortBy = defaultSort;
    this.price.set(this.priceMax());
    this.sources.forEach((s) => (s.checked = false));
    this.cruiseLines.forEach((c) => (c.checked = false));
    this.durations.forEach((d) => (d.checked = false));
    this.filtersStore.resetFilters();
  }

  onPriceChange(value: string | number): void {
    this.price.set(Number(value));
  }

  priceFillPercent(): number {
    const min = this.priceMin();
    const max = this.priceMax();
    if (max <= min) return 100;
    return ((this.price() - min) / (max - min)) * 100;
  }

  private formatDurationLabel(nights: number): string {
    const nightsLabel = this.translate.instant('HOME_SEARCH.NIGHTS');
    return `${nights} ${nightsLabel}`;
  }

  private _buildFilterHash(): string {
    const checked = (arr: FilterItem[]) =>
      arr
        .filter((x) => x.checked)
        .map((x) => x.id)
        .join(',');
    return [
      checked(this.sources),
      checked(this.cruiseLines),
      checked(this.durations),
      this.selectedSortBy,
      this.price(),
    ].join('|');
  }

  private _syncToStore(): void {
    const min = this.priceMin();
    const max = this.price();
    const priceReady = max > min && max > 0;

    this.filtersStore.updateFilters({
      source_ids: this.sources.filter((s) => s.checked).map((s) => Number(s.id)),
      cruise_line_ids: this.cruiseLines
        .filter((c) => c.checked)
        .map((c) => Number(c.id)),
      duration_nights: this.durations
        .filter((d) => d.checked)
        .map((d) => Number(d.id)),
      ...(priceReady ? { min_price: min, max_price: max } : {}),
      ...(this.selectedSortBy ? { sort_by: this.selectedSortBy } : {}),
    });
  }
}

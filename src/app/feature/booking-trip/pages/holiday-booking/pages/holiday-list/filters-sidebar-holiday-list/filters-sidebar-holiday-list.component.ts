import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import {
  DEFAULT_HOLIDAY_BUDGET,
  HolidayFiltersStore,
  HolidaySearchStore,
  type HolidayMetaOption,
} from '../../../services';

@Component({
  selector: 'app-filters-sidebar-holiday-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './filters-sidebar-holiday-list.component.html',
  styleUrl: './filters-sidebar-holiday-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltersSidebarHolidayListComponent implements OnInit {
  private readonly filtersStore = inject(HolidayFiltersStore);
  private readonly searchStore = inject(HolidaySearchStore);

  readonly availableFilters = this.filtersStore.availableFilters;
  readonly activeFilters = this.filtersStore.activeFilters;
  readonly expanded = this.filtersStore.accordionState;

  readonly sortOptions = computed<SelectOption[]>(() =>
    (this.availableFilters()?.sort_options ?? []).map((option) => ({
      value: option.value,
      label: option.label,
    })),
  );

  readonly packageCategories = computed(
    () => this.availableFilters()?.package_categories ?? [],
  );
  readonly durationRanges = computed(
    () => this.availableFilters()?.duration_ranges ?? [],
  );
  readonly hotelCategories = computed(
    () => this.availableFilters()?.hotel_categories ?? [],
  );
  readonly sources = computed<SelectOption[]>(() =>
    (this.availableFilters()?.source_slugs ?? []).map((option: HolidayMetaOption) => ({
      value: option.value,
      label: option.label,
    })),
  );

  readonly selectedSortBy = computed(() => this.activeFilters().sort ?? '');
  readonly budgetPerPerson = computed(
    () => this.activeFilters().budget_max ?? this.budgetMax(),
  );
  readonly budgetMin = computed(
    () => this.availableFilters()?.budget_min ?? DEFAULT_HOLIDAY_BUDGET.min,
  );
  readonly budgetMax = computed(
    () => this.availableFilters()?.budget_max ?? DEFAULT_HOLIDAY_BUDGET.max,
  );

  readonly themes = computed(() => this.availableFilters()?.themes ?? []);
  readonly policyOptions = computed(() => this.availableFilters()?.policy_options ?? []);

  isPolicyChecked(value: string): boolean {
    return this.activeFilters().policy === value;
  }

  togglePolicy(value: string, checked: boolean): void {
    this.filtersStore.updateFilter('policy', checked ? value : undefined);
    this.searchStore.setPage(1);
  }

  isThemeChecked(value: string): boolean {
    return this.activeFilters().themes?.includes(value) ?? false;
  }

  toggleTheme(value: string, checked: boolean): void {
    const current = this.activeFilters().themes ?? [];
    const next = checked ? [...current, value] : current.filter((item) => item !== value);
    this.filtersStore.updateFilter('themes', next.length ? next : undefined);
    this.searchStore.setPage(1);
  }

  ngOnInit(): void {
    if (!this.availableFilters()) {
      this.filtersStore.loadFilters();
    }
  }

  toggle(
    section:
      | 'packageCategory'
      | 'daysDuration'
      | 'budgetPerPerson'
      | 'source'
      | 'hotelRating'
      | 'themes'
      | 'policy',
  ): void {
    this.filtersStore.toggleAccordion(section);
  }

  resetFilters(): void {
    this.filtersStore.resetFilters();
    this.searchStore.setPage(1);
  }

  onSortChange(value: string | number | (string | number)[] | null): void {
    const sort = Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
    this.filtersStore.updateFilter('sort', sort || undefined);
    this.searchStore.setSort(sort);
  }

  isCategoryChecked(value: string): boolean {
    return this.activeFilters().package_categories?.includes(value) ?? false;
  }

  toggleCategory(value: string, checked: boolean): void {
    const current = this.activeFilters().package_categories ?? [];
    const next = checked
      ? [...current, value]
      : current.filter((item) => item !== value);
    this.filtersStore.updateFilter('package_categories', next);
    this.searchStore.setPage(1);
  }

  isDurationChecked(value: string): boolean {
    return this.activeFilters().duration_ranges?.includes(value) ?? false;
  }

  toggleDuration(value: string, checked: boolean): void {
    const current = this.activeFilters().duration_ranges ?? [];
    const next = checked
      ? [...current, value]
      : current.filter((item) => item !== value);
    this.filtersStore.updateFilter('duration_ranges', next);
    this.searchStore.setPage(1);
  }

  isSourceChecked(value: string | number): boolean {
    return this.activeFilters().source_slugs?.includes(String(value)) ?? false;
  }

  toggleSource(value: string | number, checked: boolean): void {
    const current = this.activeFilters().source_slugs ?? [];
    const valueStr = String(value);
    const next = checked
      ? [...current, valueStr]
      : current.filter((item) => item !== valueStr);
    this.filtersStore.updateFilter('source_slugs', next);
    this.searchStore.setPage(1);
  }

  isHotelCategoryChecked(value: string): boolean {
    return this.activeFilters().hotel_categories?.includes(value) ?? false;
  }

  toggleHotelCategory(value: string, checked: boolean): void {
    const current = this.activeFilters().hotel_categories ?? [];
    const next = checked
      ? [...current, value]
      : current.filter((item) => item !== value);
    this.filtersStore.updateFilter('hotel_categories', next);
    this.searchStore.setPage(1);
  }

  onBudgetChange(value: string): void {
    const budgetMax = Number(value);
    this.filtersStore.updateFilters({
      budget_min: this.budgetMin(),
      budget_max: budgetMax,
    });
    this.searchStore.setPage(1);
  }

  // Policy + themes handlers are defined above.

  budgetFillPercent(): number {
    return (
      ((this.budgetPerPerson() - this.budgetMin()) / (this.budgetMax() - this.budgetMin())) *
      100
    );
  }
}

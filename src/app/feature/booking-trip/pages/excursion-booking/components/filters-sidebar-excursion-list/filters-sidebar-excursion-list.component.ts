import {
  Component,
  ChangeDetectionStrategy,
  signal,
  inject,
  computed,
  input,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { ExcursionSearchFacade } from '../../state/excursion-search.facade';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import type { ExcursionType } from '../../data-access/models/excursion-type';
import { durationBoundsFromSelection } from '../../data-access/models/excursion-filters.model';
import { ExcursionFiltersStore } from '../../state/excursion-filters.store';

@Component({
  selector: 'app-filters-sidebar-excursion-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './filters-sidebar-excursion-list.component.html',
  styleUrl: './filters-sidebar-excursion-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltersSidebarExcursionListComponent {
  private readonly routingUtil = inject(RoutingUtil);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly translate = inject(TranslateService);
  private readonly filtersStore = inject(ExcursionFiltersStore);
  private readonly destroyRef = inject(DestroyRef);

  /** When true, shows the "Explore on map" section at the top (e.g. for Dining). */
  showMapSection = input<boolean>(false);
  excursionType = input<ExcursionType>('all-activity');

  readonly isAllActivity = computed(() => this.excursionType() === 'all-activity');
  readonly isDining = computed(() => this.excursionType() === 'dining');
  readonly isMovie = computed(() => this.excursionType() === 'movie');
  readonly usesApiFilters = computed(
    () => this.isAllActivity() || this.isDining() || this.isMovie(),
  );
  readonly availableFilters = this.filtersStore.availableFilters;
  readonly activeFilters = this.filtersStore.activeFilters;
  readonly loading = this.filtersStore.loading;
  readonly error = this.filtersStore.error;

  expanded = signal<Record<string, boolean>>({
    source: true,
    categories: true,
    activity: true,
    time: false,
    price: true,
    duration: true,
    language: true,
    cuisine: true,
    diningOptions: true,
    seating: true,
    accessibility: true,
    areas: true,
    genres: true,
    formats: true,
  });

  showMoreCategories = signal(false);
  showMoreLanguages = signal(false);

  selectedSortBy = signal('');

  private readonly sortOptionsKeys: SelectOption[] = [
    { value: 'recommended', label: 'EXCURSION_LIST.RECOMMENDED' },
    { value: 'priceLow', label: 'EXCURSION_LIST.PRICE_LOW_TO_HIGH' },
    { value: 'priceHigh', label: 'EXCURSION_LIST.PRICE_HIGH_TO_LOW' },
    { value: 'rating', label: 'EXCURSION_LIST.RATING' },
  ];

  private readonly languageChange = signal(this.translate.currentLang || 'en');

  readonly sortOptions = computed<SelectOption[]>(() => {
    if (this.usesApiFilters()) {
      return (this.availableFilters()?.sort_options ?? []).map((option) => ({
        value: option.value,
        label: option.label,
      }));
    }
    const _ = this.languageChange();
    return this.sortOptionsKeys.map((option) => ({
      ...option,
      label: this.translate.instant(option.label),
    }));
  });

  readonly providers = computed(() => this.availableFilters()?.providers ?? []);
  readonly categories = computed(() => this.availableFilters()?.categories ?? []);
  readonly durations = computed(() => this.availableFilters()?.durations ?? []);
  readonly languages = computed(() => this.availableFilters()?.guide_languages ?? []);
  readonly cuisine = computed(() => this.availableFilters()?.cuisine ?? []);
  readonly diningOptions = computed(() => this.availableFilters()?.dining_options ?? []);
  readonly seatingOptions = computed(() => this.availableFilters()?.seating_options ?? []);
  readonly accessibility = computed(() => this.availableFilters()?.accessibility ?? []);
  readonly areas = computed(() => this.availableFilters()?.areas ?? []);
  readonly genres = computed(() => this.availableFilters()?.genres ?? []);
  readonly movieLanguages = computed(() => this.availableFilters()?.languages ?? []);
  readonly movieFormats = computed(() => this.availableFilters()?.formats ?? []);
  readonly priceRange = computed(() => this.availableFilters()?.price_range);

  readonly visibleCategories = computed(() => {
    const items = this.categories();
    return this.showMoreCategories() ? items : items.slice(0, 5);
  });

  readonly visibleLanguages = computed(() => {
    const items = this.languages();
    return this.showMoreLanguages() ? items : items.slice(0, 5);
  });

  readonly selectedSort = computed(
    () => this.activeFilters().sort ?? this.sortOptions()[0]?.value ?? '',
  );

  readonly priceMaxSelected = computed(() => {
    const range = this.priceRange();
    return this.activeFilters().max_price ?? range?.max ?? 0;
  });

  readonly priceFillPercent = computed(() => {
    const range = this.priceRange();
    if (!range || range.max <= range.min) {
      return 100;
    }
    return ((this.priceMaxSelected() - range.min) / (range.max - range.min)) * 100;
  });

  sources = [
    { id: 'viator', name: 'Viator', checked: false },
    { id: 'getyourguide', name: 'GetYourGuide', checked: false },
    { id: 'klook', name: 'Klook', checked: false },
    { id: 'expedia', name: 'Expedia Local', checked: false },
    { id: 'internal', name: 'Internal Entry', checked: false },
    { id: 'cruiseline', name: 'CruiseLine API', checked: false },
  ];

  mockCategories = [
    { id: 'daytrips', name: 'Day trips', checked: false },
    { id: 'otherexperiences', name: 'Other experiences', checked: false },
    { id: 'guidedtours', name: 'Guided tours', checked: false },
    { id: 'entrytickets', name: 'Entry tickets', checked: false },
    { id: 'privatetours', name: 'Private tours', checked: false },
  ];

  activities = [
    { id: 'localculture', name: 'Local culture', checked: false },
    { id: 'architecture', name: 'Architecture', checked: false },
    { id: 'citysightseeing', name: 'City sightseeing', checked: false },
    { id: 'naturespots', name: 'Nature spots', checked: false },
    { id: 'desertsafari', name: 'Desert safari', checked: false },
  ];

  constructor() {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.languageChange.set(this.translate.currentLang);
      });
  }

  toggle(section: string): void {
    this.expanded.update((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }

  onSortChange(sort: string): void {
    this.selectedSortBy.set(sort);
    if (this.usesApiFilters()) {
      this.filtersStore.updateFilter('sort', sort || undefined);
    }
  }

  onProviderToggle(providerId: number, checked: boolean): void {
    const current = this.activeFilters().provider_ids ?? [];
    const updated = checked
      ? [...current, providerId]
      : current.filter((id) => id !== providerId);
    this.filtersStore.updateFilter(
      'provider_ids',
      updated.length ? updated : undefined,
    );
  }

  onCategoryToggle(categoryId: number, checked: boolean): void {
    const current = this.activeFilters().category_ids ?? [];
    const updated = checked
      ? [...current, categoryId]
      : current.filter((id) => id !== categoryId);
    this.filtersStore.updateFilter('category_ids', updated);
  }

  onDurationToggle(durationId: string, checked: boolean): void {
    const current = this.activeFilters().duration_ids ?? [];
    const updated = checked
      ? [...current, durationId]
      : current.filter((id) => id !== durationId);
    const selected = this.durations().filter((item) => updated.includes(item.id));

    this.filtersStore.updateFilters({
      duration_ids: updated.length ? updated : undefined,
      ...durationBoundsFromSelection(selected),
    });
  }

  onLanguageToggle(language: string, checked: boolean): void {
    this.toggleStringFilter('guide_languages', language, checked);
  }

  onCuisineToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('cuisine', value, checked);
  }

  onDiningOptionToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('dining_options', value, checked);
  }

  onSeatingToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('seating_options', value, checked);
  }

  onAccessibilityToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('accessibility', value, checked);
  }

  onAreaToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('areas', value, checked);
  }

  onGenreToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('genres', value, checked);
  }

  onMovieLanguageToggle(value: string, checked: boolean): void {
    this.toggleStringFilter('languages', value, checked);
  }

  onFormatToggle(formatId: number, checked: boolean): void {
    const current = this.activeFilters().format_ids ?? [];
    const updated = checked
      ? [...current, formatId]
      : current.filter((id) => id !== formatId);
    this.filtersStore.updateFilter(
      'format_ids',
      updated.length ? updated : undefined,
    );
  }

  onPriceChange(value: string | number): void {
    const range = this.priceRange();
    if (!range) {
      return;
    }
    const max = Number(value);
    this.filtersStore.updateFilters({
      min_price: range.min,
      max_price: max,
    });
  }

  isProviderSelected(providerId: number): boolean {
    return this.activeFilters().provider_ids?.includes(providerId) ?? false;
  }

  isCategorySelected(categoryId: number): boolean {
    return this.activeFilters().category_ids?.includes(categoryId) ?? false;
  }

  isDurationSelected(durationId: string): boolean {
    return this.activeFilters().duration_ids?.includes(durationId) ?? false;
  }

  isLanguageSelected(language: string): boolean {
    return this.isStringSelected('guide_languages', language);
  }

  isCuisineSelected(value: string): boolean {
    return this.isStringSelected('cuisine', value);
  }

  isDiningOptionSelected(value: string): boolean {
    return this.isStringSelected('dining_options', value);
  }

  isSeatingSelected(value: string): boolean {
    return this.isStringSelected('seating_options', value);
  }

  isAccessibilitySelected(value: string): boolean {
    return this.isStringSelected('accessibility', value);
  }

  isAreaSelected(value: string): boolean {
    return this.isStringSelected('areas', value);
  }

  isGenreSelected(value: string): boolean {
    return this.isStringSelected('genres', value);
  }

  isMovieLanguageSelected(value: string): boolean {
    return this.isStringSelected('languages', value);
  }

  isFormatSelected(formatId: number): boolean {
    return this.activeFilters().format_ids?.includes(formatId) ?? false;
  }

  resetFilters(): void {
    this.selectedSortBy.set('');
    this.sources.forEach((source) => (source.checked = false));
    this.mockCategories.forEach((category) => (category.checked = false));
    this.activities.forEach((activity) => (activity.checked = false));
    if (this.usesApiFilters()) {
      this.filtersStore.resetFilters();
    }
  }

  exploreMap(): void {
    this.searchFacade.prefetchActivityMaps();
    void this.routingUtil.navigate('excursions/explore-map');
  }

  private toggleStringFilter(
    key:
      | 'guide_languages'
      | 'cuisine'
      | 'dining_options'
      | 'seating_options'
      | 'accessibility'
      | 'areas'
      | 'genres'
      | 'languages',
    value: string,
    checked: boolean,
  ): void {
    const current = this.activeFilters()[key] ?? [];
    const updated = checked
      ? [...current, value]
      : current.filter((item) => item !== value);
    this.filtersStore.updateFilter(key, updated.length ? updated : undefined);
  }

  private isStringSelected(
    key:
      | 'guide_languages'
      | 'cuisine'
      | 'dining_options'
      | 'seating_options'
      | 'accessibility'
      | 'areas'
      | 'genres'
      | 'languages',
    value: string,
  ): boolean {
    return this.activeFilters()[key]?.includes(value) ?? false;
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { SelectInputComponent } from 'shared/components/inputs';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import type {
  ReportsListParams,
  ReportsPeriodOption,
  ReportsServiceOption,
} from '../../models/reports-api.model';

const DEFAULT_PER_PAGE_OPTIONS = [10, 25, 50, 100];

@Component({
  selector: 'app-reports-filters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './reports-filters.component.html',
  styleUrl: './reports-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsFiltersComponent {
  private readonly translate = inject(TranslateService);
  private readonly searchSubject = new Subject<string>();

  readonly value = input<ReportsListParams>({});
  readonly services = input<ReportsServiceOption[]>([]);
  readonly periods = input<ReportsPeriodOption[]>([]);
  readonly perPageOptions = input<number[]>([]);

  readonly filtersChange = output<ReportsListParams>();

  pageSize = signal(10);
  selectedServices = signal<string[]>([]);
  selectedPeriod = signal<string>('');
  showCustomRange = signal(false);
  dateFrom = signal<Date | null>(null);
  dateTo = signal<Date | null>(null);
  searchTerm = signal('');

  readonly pageSizeSelectOptions = computed(() => {
    const options = this.perPageOptions().length
      ? this.perPageOptions()
      : DEFAULT_PER_PAGE_OPTIONS;
    return options.map((size) => ({ value: size, label: String(size) }));
  });

  readonly serviceTypeOptions = computed(() =>
    this.services().map((item) => ({ value: item.key, label: item.label })),
  );

  readonly dateRangeOptions = computed(() =>
    this.periods().map((item) => ({ value: item.value, label: item.label })),
  );

  get dateRangePlaceholder(): string {
    return this.translate.instant('SELECT_DATE_RANGE');
  }

  constructor() {
    effect(() => this.syncFromValue(this.value()));

    this.searchSubject
      .pipe(debounceTime(800), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((term) => {
        this.searchTerm.set(term);
        this.emitChange();
      });
  }

  onPageSizeChange(value: unknown): void {
    this.pageSize.set(Number(value) || 10);
    this.emitChange();
  }

  onServicesChange(value: unknown): void {
    const services = Array.isArray(value)
      ? value.map(String)
      : value
        ? [String(value)]
        : [];
    this.selectedServices.set(services);
    this.emitChange();
  }

  onPeriodChange(value: unknown): void {
    const period = value ? String(value) : '';
    this.selectedPeriod.set(period);
    this.showCustomRange.set(period === 'custom_range');
    if (period !== 'custom_range') {
      this.dateFrom.set(null);
      this.dateTo.set(null);
    }
    this.emitChange();
  }

  onDateFromChange(date: Date | null): void {
    this.dateFrom.set(date ? new Date(date) : null);
    this.emitChange();
  }

  onDateToChange(date: Date | null): void {
    this.dateTo.set(date ? new Date(date) : null);
    this.emitChange();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value ?? '');
  }

  private syncFromValue(value: ReportsListParams): void {
    this.pageSize.set(value.per_page ?? 10);
    this.selectedServices.set(value.services ?? []);
    this.selectedPeriod.set(value.period ?? '');
    this.showCustomRange.set(value.period === 'custom_range');
    this.dateFrom.set(value.date_from ? new Date(value.date_from) : null);
    this.dateTo.set(value.date_to ? new Date(value.date_to) : null);
    this.searchTerm.set(value.search ?? '');
  }

  private emitChange(): void {
    const params: ReportsListParams = {
      per_page: this.pageSize() || 10,
    };
    const period = this.selectedPeriod();
    const search = this.searchTerm().trim();
    const services = this.selectedServices();

    if (services.length) {
      params.services = services;
    }
    if (period) {
      params.period = period;
    }
    if (period === 'custom_range') {
      params.date_from = this.toApiDate(this.dateFrom());
      params.date_to = this.toApiDate(this.dateTo());
    }
    if (search) {
      params.search = search;
    }

    this.filtersChange.emit(params);
  }

  private toApiDate(date: Date | null): string | undefined {
    if (!date) {
      return undefined;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

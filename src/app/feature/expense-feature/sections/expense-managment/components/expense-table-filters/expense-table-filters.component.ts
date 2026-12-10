import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';

export interface ExpenseFilterState {
  pageSize: number;
  serviceType: string;
  dateRange: string;
  dateFrom: string;
  dateTo: string;
  searchTerm: string;
}

@Component({
  selector: 'app-expense-table-filters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './expense-table-filters.component.html',
  styleUrl: './expense-table-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseTableFiltersComponent implements OnInit, OnDestroy {
  private translate = inject(TranslateService);
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  // Internal signals
  pageSize = signal<number>(10);
  selectedServiceType = signal<string>('');
  selectedDateRange = signal<string>('');
  dateFrom = signal<Date | null>(null);
  dateTo = signal<Date | null>(null);
  searchTerm = signal<string>('');

  // Computed: show custom date pickers only when 'custom' is selected
  showCustomRange = computed(() => this.selectedDateRange() === 'custom');

  // Output to parent
  filterChange = output<ExpenseFilterState>();

  readonly pageSizeOptions = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  readonly serviceTypeOptions = [
    { label: 'All Services', value: '' },
    { label: 'Flight', value: 'flight' },
    { label: 'Hotel', value: 'hotel' },
    { label: 'Cab Transfer', value: 'cab_transfer' },
    { label: 'Cab Rental', value: 'cab_rental' },
    { label: 'Train', value: 'train' },
    { label: 'Cruise', value: 'cruise' },
    { label: 'Excursion', value: 'excursion' },
  ];

  get dateRangeOptions(): Array<{ label: string; value: string }> {
    return [
      { value: 'last_7_days', label: this.translate.instant('LAST_7_DAYS') || 'Last 7 Days' },
      { value: 'last_14_days', label: this.translate.instant('LAST_14_DAYS') || 'Last 14 Days' },
      { value: 'last_30_days', label: this.translate.instant('LAST_30_DAYS') || 'Last 30 Days' },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') || 'Custom Range' },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE') || 'Date range';
  }

  ngOnInit(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.searchTerm.set(value);
        this.emit();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  onPageSizeChange(value: any): void {
    this.pageSize.set(Number(value) || 10);
    this.emit();
  }

  onServiceTypeChange(value: any): void {
    this.selectedServiceType.set(value || '');
    this.emit();
  }

  onDateRangeChange(value: any): void {
    const strVal = String(value ?? '');
    this.selectedDateRange.set(strVal);

    if (strVal !== 'custom') {
      this.dateFrom.set(null);
      this.dateTo.set(null);
    }

    this.emit();
  }

  onDateFromChange(isoString: string): void {
    this.dateFrom.set(isoString ? new Date(isoString) : null);
    this.emit();
  }

  onDateToChange(isoString: string): void {
    this.dateTo.set(isoString ? new Date(isoString) : null);
    this.emit();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  private emit(): void {
    const from = this.dateFrom();
    const to = this.dateTo();
    this.filterChange.emit({
      pageSize: this.pageSize(),
      serviceType: this.selectedServiceType(),
      dateRange: this.selectedDateRange(),
      dateFrom: from ? from.toISOString() : '',
      dateTo: to ? to.toISOString() : '',
      searchTerm: this.searchTerm(),
    });
  }
}

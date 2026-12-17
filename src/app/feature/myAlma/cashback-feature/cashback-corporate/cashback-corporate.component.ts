import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { NoDataComponent } from '../../../../shared/components/no-data/no-data.component';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../cashback.service';
import {
  CashbackAchievement,
  CashbackAchievementFilters,
} from '../models/cashback.model';
import { CashbackFiltersState } from '../state/cashback-filters.state';
import { cashbackErrorMessage } from '../utils/cashback-error.util';
import {
  formatDateTime,
  formatMoney,
  toApiDate,
} from '../utils/cashback-format.util';

interface AchievementRow {
  id: number;
  corporateName: string;
  achievedAt: string;
  totalAchievedAmount: string;
  tierLevel: string;
  cashbackEarned: string;
  status: string;
}

@Component({
  selector: 'app-cashback-corporate',
  imports: [
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    NoDataComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './cashback-corporate.component.html',
  styleUrl: './cashback-corporate.component.css',
})
export class CashbackCorporateComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);
  private readonly filtersState = inject(CashbackFiltersState);

  private readonly searchSubject = new Subject<string>();

  pageSize: string | number = 10;
  selectedTier: string | number = '';
  readonly selectedDateRange = signal<string | number>('');
  readonly showCustomRange = signal(false);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  selectedStatus: string | number = '';
  searchTerm = '';

  rows: AchievementRow[] = [];
  pageRows: AchievementRow[] = [];
  private achievements: CashbackAchievement[] = [];
  loading = false;
  currentPage = 1;
  totalPages = 1;
  startItemIndex = 0;
  endItemIndex = 0;

  columns: TableColumn[] = [
    { key: 'corporateName', label: 'CORPORATE_NAME', sortable: true },
    { key: 'achievedAt', label: 'ACHIEVED_DATE', sortable: true },
    { key: 'totalAchievedAmount', label: 'TOTAL_ACHIEVED_AMOUNT', sortable: true },
    { key: 'tierLevel', label: 'TIER_LEVEL', sortable: true },
    { key: 'cashbackEarned', label: 'CASHBACK_EARNED', sortable: true },
    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      formatter: (value: unknown) => this.statusLabel(value),
    },
  ];

  actions: TableAction[] = [
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: AchievementRow) => this.viewRow(row),
    },
  ];

  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showPageSizeSelector: false,
    showBulkActions: false,
  };

  pageSizeOptions: SelectOption[] = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  tierOptions: SelectOption[] = [];
  dateRangeOptions: SelectOption[] = [];
  statusOptions: SelectOption[] = [];

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE');
  }

  ngOnInit(): void {
    this.initTranslations();
    this.loadTierOptions();
    this.fetchAchievements();

    this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((term) => {
        this.searchTerm = term;
        this.currentPage = 1;
        this.fetchAchievements();
      });

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.initTranslations();
        this.applyRows();
      });
  }

  private initTranslations(): void {
    this.dateRangeOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('LAST_7_DAYS'), value: 7 },
      { label: this.translate.instant('LAST_14_DAYS'), value: 14 },
      { label: this.translate.instant('LAST_30_DAYS'), value: 30 },
      { label: this.translate.instant('LAST_90_DAYS'), value: 90 },
      { label: this.translate.instant('CUSTOM_RANGE'), value: 'custom' },
    ];

    this.statusOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('ISSUED'), value: 'issued' },
      { label: this.translate.instant('PENDING'), value: 'pending' },
    ];

    this.tierOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      ...this.tierOptions.filter((option) => option.value !== 'all'),
    ];
  }

  private loadTierOptions(): void {
    this.cashbackService
      .getSchemes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const tiers = Array.from(
            new Set(
              (response.data ?? [])
                .map((scheme) => scheme.tier_level)
                .filter((tier): tier is string => !!tier),
            ),
          ).sort((a, b) => a.localeCompare(b));

          this.tierOptions = [
            { label: this.translate.instant('ALL'), value: 'all' },
            ...tiers.map((tier) => ({ label: tier, value: tier })),
          ];
        },
        error: () => {
        },
      });
  }

  private buildFilters(): CashbackAchievementFilters {
    const filters: CashbackAchievementFilters = {};

    if (this.selectedTier && this.selectedTier !== 'all') {
      filters.tier = String(this.selectedTier);
    }

    if (this.selectedStatus && this.selectedStatus !== 'all') {
      filters.status = String(this.selectedStatus);
    }

    const range = this.selectedDateRange();
    if (range === 'custom') {
      const from = toApiDate(this.dateFrom());
      const to = toApiDate(this.dateTo());
      if (from) filters.date_from = from;
      if (to) filters.date_to = to;
    } else if (range !== '' && range !== 'all') {
      const days = Number(range);
      if (Number.isFinite(days) && days > 0) {
        const to = new Date();
        const from = new Date();
        from.setDate(from.getDate() - (days - 1));
        filters.date_from = toApiDate(from);
        filters.date_to = toApiDate(to);
      }
    }

    const search = this.searchTerm.trim();
    if (search) {
      filters.search = search;
    }

    return filters;
  }

  private fetchAchievements(): void {
    const filters = this.buildFilters();
    this.filtersState.setAchievementFilters(filters);

    this.loading = true;
    this.cashbackService
      .getAchievements(filters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.achievements = response.data ?? [];
          this.loading = false;
          this.applyRows();
        },
        error: (error) => {
          this.achievements = [];
          this.loading = false;
          this.applyRows();
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  private applyRows(): void {
    this.rows = this.achievements.map((achievement) => this.toRow(achievement));
    this.updatePagination();
  }

  private toRow(achievement: CashbackAchievement): AchievementRow {
    return {
      id: achievement.id,
      corporateName: achievement.corporate_name || '-',
      achievedAt: formatDateTime(achievement.achieved_at),
      totalAchievedAmount: formatMoney(achievement.total_achieved_amount),
      tierLevel: achievement.tier_level || '-',
      cashbackEarned: formatMoney(achievement.cashback_earned),
      status: achievement.status,
    };
  }

  private statusLabel(status: unknown): string {
    const value = typeof status === 'string' ? status.trim() : '';
    if (!value) {
      return '-';
    }
    const key = value.toUpperCase();
    const translated = this.translate.instant(key);
    if (translated && translated !== key) {
      return translated;
    }
    const words = value.replace(/[_-]+/g, ' ').trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  private updatePagination(): void {
    const pageSize = Number(this.pageSize) || 10;
    this.totalPages = Math.max(1, Math.ceil(this.rows.length / pageSize));

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * pageSize;
    this.pageRows = this.rows.slice(start, start + pageSize);
    this.startItemIndex = this.rows.length === 0 ? 0 : start + 1;
    this.endItemIndex = Math.min(start + pageSize, this.rows.length);
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    this.pageSize = Array.isArray(value) ? value[0] : value;
    this.currentPage = 1;
    this.updatePagination();
  }

  onTierChange(value: string | number | (string | number)[]): void {
    this.selectedTier = Array.isArray(value) ? value[0] : value;
    this.currentPage = 1;
    this.fetchAchievements();
  }

  onDateRangeChange(
    value: string | number | (string | number)[] | null | undefined,
  ): void {
    let normalized: string | number;
    if (value == null) {
      normalized = '';
    } else if (Array.isArray(value)) {
      normalized = value[0] ?? '';
    } else {
      normalized = value;
    }
    this.selectedDateRange.set(normalized);
    this.showCustomRange.set(normalized === 'custom');
    if (normalized !== 'custom') {
      this.dateFrom.set(null);
      this.dateTo.set(null);
    }
    this.currentPage = 1;
    this.fetchAchievements();
  }

  onDateFromChange(date: Date | string | null): void {
    this.dateFrom.set(this.toDate(date));
    this.currentPage = 1;
    this.fetchAchievements();
  }

  onDateToChange(date: Date | string | null): void {
    this.dateTo.set(this.toDate(date));
    this.currentPage = 1;
    this.fetchAchievements();
  }

  private toDate(date: Date | string | null): Date | null {
    if (date == null || date === '') {
      return null;
    }
    return date instanceof Date ? date : new Date(date);
  }

  onStatusChange(value: string | number | (string | number)[]): void {
    this.selectedStatus = Array.isArray(value) ? value[0] : value;
    this.currentPage = 1;
    this.fetchAchievements();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value ?? '');
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagination();
  }

  onPrevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  onNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  viewRow(row: AchievementRow): void {
    this.router.navigate(['/alma/cashback/achievement-details', row.id]);
  }
}

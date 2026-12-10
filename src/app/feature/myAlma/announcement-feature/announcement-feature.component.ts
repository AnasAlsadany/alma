import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent } from 'shared/components/inputs';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { LoadingSpinnerComponent } from 'shared/components/loading/loading-spinner.component';
import {
  PaginationComponent,
  PaginationData,
} from 'shared/components/pagination';
import { TabsComponent } from '../../booking-trip/shared/ui/tabs/tabs.component';

import { AddAnnouncementDrawerComponent } from './components/add-announcement-drawer/add-announcement-drawer.component';
import { AnnouncementCardComponent } from './components/announcement-card/announcement-card.component';
import { AnnouncementNoDataComponent } from './components/announcement-no-data/announcement-no-data.component';
import { AnnouncementFacade } from './service/facade/announcement.facade';
import { Announcement } from './models/announcement.model';

@Component({
  selector: 'app-announcement-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    FormsModule,
    CustomBtnComponent,
    TabsComponent,
    CustomDatePickerComponent,
    SelectInputComponent,
    InputTextComponent,
    LoadingSpinnerComponent,
    PaginationComponent,
    AnnouncementNoDataComponent,
    AnnouncementCardComponent,
    AddAnnouncementDrawerComponent,
  ],
  templateUrl: './announcement-feature.component.html',
  styleUrl: './announcement-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnouncementFeatureComponent implements OnInit {
  readonly facade = inject(AnnouncementFacade);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly tabAll = 'ANNOUNCEMENT_PAGE.TAB_ALL';
  readonly tabByMe = 'ANNOUNCEMENT_PAGE.TAB_BY_ME';
  readonly tabKeys: string[] = [this.tabAll, this.tabByMe];

  readonly openAddAnnouncementDrawer = signal(false);
  readonly editingAnnouncement = signal<Announcement | null>(null);

  readonly activeTab = signal<string>(this.tabAll);
  readonly selectedDateRange = signal<string | number>('');
  readonly showCustomRange = signal(false);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  readonly searchQuery = signal('');

  private readonly searchSubject = new Subject<string>();

  readonly paginationData = computed<PaginationData>(() => {
    const p = this.facade.pagination();
    return {
      current_page: p.current_page,
      last_page: p.last_page,
      per_page: p.per_page,
      total: p.total,
      from: p.from,
      to: p.to,
    };
  });

  get dateRangeOptions(): Array<{ label: string; value: string | number }> {
    const presets = this.facade.filters()?.date_presets ?? [];
    const fromApi = presets.map((p) => ({
      value: p.days,
      label: p.label,
    }));
    return [
      { value: '', label: this.translate.instant('ALL_TIME') },
      ...(fromApi.length
        ? fromApi
        : [
            { value: 7, label: this.translate.instant('LAST_7_DAYS') },
            { value: 30, label: this.translate.instant('LAST_30_DAYS') },
            { value: 90, label: this.translate.instant('LAST_90_DAYS') },
          ]),
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('ANNOUNCEMENT_PAGE.DATE_PLACEHOLDER');
  }

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      const apiTab = tab === this.tabByMe ? 'by_me' : 'all';
      if (this.facade.tab() !== apiTab) {
        this.facade.setTab(apiTab);
      }
    });

    this.searchSubject
      .pipe(
        debounceTime(350),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((q) => this.facade.setSearch(q));
  }

  ngOnInit(): void {
    this.facade.loadMeta();
    this.facade.loadFilters();
  }

  showFilteredEmpty(): boolean {
    return (
      !this.facade.loading() &&
      this.facade.items().length === 0 &&
      this.facade.hasActiveFilters()
    );
  }

  showCreateEmpty(): boolean {
    return (
      !this.facade.loading() &&
      this.facade.items().length === 0 &&
      !this.facade.hasActiveFilters() &&
      !this.facade.error()
    );
  }

  onAddAnnouncement(): void {
    this.editingAnnouncement.set(null);
    this.openAddAnnouncementDrawer.set(true);
  }

  onEditAnnouncement(ann: Announcement): void {
    this.editingAnnouncement.set(ann);
    this.openAddAnnouncementDrawer.set(true);
  }

  onAnnouncementSubmitted(): void {
    this.editingAnnouncement.set(null);
  }

  retryLoad(): void {
    this.facade.loadAnnouncements();
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.searchSubject.next(value);
  }

  onPageChange(page: number): void {
    this.facade.setPage(page);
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

    if (normalized === 'custom') {
      return;
    }

    this.dateFrom.set(null);
    this.dateTo.set(null);

    if (normalized === '' || normalized == null) {
      this.facade.setDateRange('', '');
      return;
    }

    const days = Number(normalized);
    if (!Number.isFinite(days) || days <= 0) {
      this.facade.setDateRange('', '');
      return;
    }

    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - days);
    this.facade.setDateRange(this.toYmd(from), this.toYmd(to));
  }

  onDateFromChange(date: Date | string | null): void {
    if (date == null || date === '') {
      this.dateFrom.set(null);
    } else {
      this.dateFrom.set(date instanceof Date ? date : new Date(date));
    }
    this.applyCustomRange();
  }

  onDateToChange(date: Date | string | null): void {
    if (date == null || date === '') {
      this.dateTo.set(null);
    } else {
      this.dateTo.set(date instanceof Date ? date : new Date(date));
    }
    this.applyCustomRange();
  }

  private applyCustomRange(): void {
    const from = this.dateFrom();
    const to = this.dateTo();
    if (!from && !to) return;
    this.facade.setDateRange(
      from ? this.toYmd(from) : '',
      to ? this.toYmd(to) : '',
    );
  }

  private toYmd(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}

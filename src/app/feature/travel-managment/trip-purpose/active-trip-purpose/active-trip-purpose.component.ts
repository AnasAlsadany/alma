import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { TripPurposeService } from '../trip-purpose.service';
import { TripPurpose } from '../model/trip-purpose.model';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { EditTripPurposeComponent } from '../edit-trip-purpose/edit-trip-purpose.component';
import { ViewTripPurposeComponent } from '../view-trip-purpose/view-trip-purpose.component';

@Component({
  selector: 'app-active-trip-purpose',
  imports: [
    CustomTableComponent,
    EditTripPurposeComponent,
    ViewTripPurposeComponent,
    ConfirmCardComponent,
    TranslateModule,
  ],
  templateUrl: './active-trip-purpose.component.html',
  styleUrl: './active-trip-purpose.component.css',
})
export class ActiveTripPurposeComponent implements OnInit, OnDestroy {
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  showEditModal = false;
  showViewModal = false;
  showArchiveConfirm = false;
  selectedRow: TripPurpose | null = null;
  rowPendingArchive: TripPurpose | null = null;
  ActiveTripPurpose: TripPurpose[] = [];
  loading = false;

  private readonly subscription = new Subscription();
  private loadSubscription?: Subscription;
  private searchTerm = '';
  private readonly searchTerm$ = new Subject<string>();

  private readonly tripForLabels: Record<string, string> = {
    business: 'BUSINESS',
    personal: 'PERSONAL',
    lta: 'LTA',
    guest: 'GUEST',
  };

  columns: TableColumn[] = [
    {
      key: 'trip_for',
      label: 'TRIP_FOR',
      sortable: true,
      filterable: true,
      formatter: (value: string) => this.formatTripFor(value),
    },
    {
      key: 'trip_code',
      label: 'TRIP_CODE',
      sortable: true,
      filterable: true,
    },
    {
      key: 'trip_purpose',
      label: 'TRIP_PURPOSE',
      sortable: true,
      filterable: true,
    },
    {
      key: 'created_at',
      label: 'CREATED_DATE',
      sortable: true,
      filterable: true,
      formatter: (value: string) => this.formatCreatedDate(value),
    },
  ];

  actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      tooltip: 'EDIT',
      action: (row) => this.editRow(row),
    },
    {
      label: '',
      icon: 'view',
      tooltip: 'VIEW',
      action: (row) => this.viewRow(row),
    },
    {
      label: '',
      icon: 'archive',
      tooltip: 'ARCHIVE',
      skipConfirmation: true,
      action: (row) => this.openArchiveConfirm(row),
    },
  ];

  config = {
    title: 'ACTIVE_TRIP_PURPOSES',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
    showRowSelection: false,
  };

  ngOnInit(): void {
    this.loadTripPurposes();
    this.subscription.add(
      this.tripPurposeService.changes$.subscribe(() => this.loadTripPurposes())
    );
    this.subscription.add(
      this.searchTerm$
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe((term) => {
          this.searchTerm = term;
          this.loadTripPurposes();
        })
    );
  }

  ngOnDestroy(): void {
    this.loadSubscription?.unsubscribe();
    this.subscription.unsubscribe();
  }

  loadTripPurposes(): void {
    this.loading = true;
    this.loadSubscription?.unsubscribe();
    this.loadSubscription = this.tripPurposeService
      .getAllTripPurposes({ is_active: true, search: this.searchTerm })
      .subscribe({
        next: (response) => {
          this.ActiveTripPurpose = (response.data || []).map((row) => ({
            ...row,
            trip_purpose:
              row.trip_purpose || row.trip_purpose_description || '',
          }));
          this.loading = false;
        },
        error: (error) => {
          this.ActiveTripPurpose = [];
          this.loading = false;
          this.snackbarService.error(
            error.error?.message ||
              error.message ||
              'Failed to get trip purposes'
          );
        },
      });
  }

  onFilterChange(filters: { search?: string }): void {
    this.searchTerm$.next(filters.search ?? '');
  }

  viewRow(row: TripPurpose): void {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  editRow(row: TripPurpose): void {
    this.selectedRow = row;
    this.showEditModal = true;
  }

  openArchiveConfirm(row: TripPurpose): void {
    this.rowPendingArchive = row;
    this.showArchiveConfirm = true;
  }

  cancelArchiveConfirm(): void {
    this.showArchiveConfirm = false;
    this.rowPendingArchive = null;
  }

  confirmArchive(): void {
    if (!this.rowPendingArchive?.id) {
      this.cancelArchiveConfirm();
      return;
    }

    const id = this.rowPendingArchive.id;
    this.subscription.add(
      this.tripPurposeService.deleteTripPurpose(id).subscribe({
        next: (response) => {
          this.snackbarService.success(
            response.message || 'Trip purpose archived successfully'
          );
          this.cancelArchiveConfirm();
        },
        error: (error) => {
          this.snackbarService.error(
            error.error?.message ||
              error.message ||
              'Failed to archive trip purpose'
          );
          this.cancelArchiveConfirm();
        },
      })
    );
  }

  onEditTripPurpose(): void {
    this.closeEditModal();
  }

  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedRow = null;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedRow = null;
  }

  onViewToEdit(): void {
    this.showViewModal = false;
    this.showEditModal = true;
  }

  private formatCreatedDate(value: string): string {
    if (!value) {
      return '';
    }
    const date = new Date(value.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}-${month}-${date.getFullYear()}`;
  }

  private formatTripFor(value: string): string {
    const key = this.tripForLabels[value];
    return key ? this.translate.instant(key) : value || '';
  }
}

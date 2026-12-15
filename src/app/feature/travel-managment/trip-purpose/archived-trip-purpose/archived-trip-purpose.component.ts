import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { EditTripPurposeComponent } from '../edit-trip-purpose/edit-trip-purpose.component';
import { ViewTripPurposeComponent } from '../view-trip-purpose/view-trip-purpose.component';
import { TripPurposeService } from '../trip-purpose.service';
import { TripPurpose } from '../model/trip-purpose.model';
import { SnackbarService } from '../../../../shared/components/snackbar';

@Component({
  selector: 'app-archived-trip-purpose',
  imports: [
    CustomTableComponent,
    EditTripPurposeComponent,
    ViewTripPurposeComponent,
    ConfirmCardComponent,
    TranslateModule,
  ],
  templateUrl: './archived-trip-purpose.component.html',
  styleUrl: './archived-trip-purpose.component.css',
})
export class ArchivedTripPurposeComponent implements OnInit, OnDestroy {
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  showEditModal = false;
  showViewModal = false;
  showDeleteConfirm = false;
  selectedRow: TripPurpose | null = null;
  rowPendingDelete: TripPurpose | null = null;
  archivedTripPurpose: TripPurpose[] = [];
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
      icon: 'unarchive',
      tooltip: 'UNARCHIVE',
      class: 'btn-unarchive',
      action: (row) => this.unarchiveRow(row),
    },
    {
      label: '',
      icon: 'delete',
      tooltip: 'DELETE',
      skipConfirmation: true,
      action: (row) => this.openDeleteConfirm(row),
    },
  ];

  config = {
    title: 'ARCHIVED_TRIP_PURPOSES',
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

  onFilterChange(filters: { search?: string }): void {
    this.searchTerm$.next(filters.search ?? '');
  }

  loadTripPurposes(): void {
    this.loading = true;
    this.loadSubscription?.unsubscribe();
    this.loadSubscription = this.tripPurposeService
      .getAllTripPurposes({ is_active: false, search: this.searchTerm })
      .subscribe({
        next: (response) => {
          this.archivedTripPurpose = (response.data || []).map((row) => ({
            ...row,
            trip_purpose:
              row.trip_purpose || row.trip_purpose_description || '',
          }));
          this.loading = false;
        },
        error: (error) => {
          this.archivedTripPurpose = [];
          this.loading = false;
          this.snackbarService.error(
            error.error?.message ||
              error.message ||
              'Failed to get archived trip purposes'
          );
        },
      });
  }

  editRow(row: TripPurpose): void {
    this.selectedRow = row;
    this.showEditModal = true;
  }

  viewRow(row: TripPurpose): void {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  unarchiveRow(row: TripPurpose): void {
    if (!row.id) {
      return;
    }

    this.subscription.add(
      this.tripPurposeService.unarchiveTripPurpose(row.id).subscribe({
        next: (response) => {
          this.snackbarService.success(
            response.message || 'Trip purpose unarchived successfully'
          );
        },
        error: (error) => {
          this.snackbarService.error(
            error.error?.message ||
              error.message ||
              'Failed to unarchive trip purpose'
          );
        },
      })
    );
  }

  openDeleteConfirm(row: TripPurpose): void {
    this.rowPendingDelete = row;
    this.showDeleteConfirm = true;
  }

  cancelDeleteConfirm(): void {
    this.showDeleteConfirm = false;
    this.rowPendingDelete = null;
  }

  confirmPermanentDelete(): void {
    if (!this.rowPendingDelete?.id) {
      this.cancelDeleteConfirm();
      return;
    }

    const id = this.rowPendingDelete.id;
    this.subscription.add(
      this.tripPurposeService.deleteTripPurpose(id).subscribe({
        next: (response) => {
          this.snackbarService.success(
            response.message || 'Trip purpose deleted successfully'
          );
          this.cancelDeleteConfirm();
        },
        error: (error) => {
          this.snackbarService.error(
            error.error?.message ||
              error.message ||
              'Failed to delete trip purpose'
          );
          this.cancelDeleteConfirm();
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

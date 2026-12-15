import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { EditTripPurposeComponent } from '../edit-trip-purpose/edit-trip-purpose.component';
import { ViewTripPurposeComponent } from '../view-trip-purpose/view-trip-purpose.component';
import { TripPurposeService } from '../trip-purpose.service';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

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
  showEditModal = false;
  showViewModal = false;
  pendingDeleteRow: any = null;
  selectedRow: any = null;
  archivedTripPurpose: any = [];
  private readonly subscription = new Subscription();
  private loadSubscription?: Subscription;
  private searchTerm = '';
  private readonly searchTerm$ = new Subject<string>();

  constructor(
    private tripPurposeService: TripPurposeService,
    private snackbarService: SnackbarService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.getAllTripPurposes();
    this.subscription.add(
      this.tripPurposeService.changes$.subscribe(() => this.getAllTripPurposes()),
    );
    this.subscription.add(
      this.searchTerm$
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe((term) => {
          this.searchTerm = term;
          this.getAllTripPurposes();
        }),
    );
  }

  ngOnDestroy(): void {
    this.loadSubscription?.unsubscribe();
    this.subscription.unsubscribe();
  }

  onFilterChange(filters: { search?: string }): void {
    this.searchTerm$.next(filters.search ?? '');
  }

  getAllTripPurposes(): void {
    this.loading = true;
    this.loadSubscription?.unsubscribe();
    this.loadSubscription = this.tripPurposeService
      .getAllTripPurposes({ is_active: false, search: this.searchTerm })
      .subscribe({
        next: (response) => {
          this.archivedTripPurpose = response.data || [];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading archived trip purposes:', error);
          this.archivedTripPurpose = [];
          this.loading = false;
          this.snackbarService.error(
            error?.error?.message ||
              this.translate.instant('TRIP_PURPOSE_LOAD_ERROR')
          );
        },
      });
  }

  loading = false;

  columns = [
    {
      key: 'trip_for',
      label: 'TRIP_FOR',
      sortable: true,
      filterable: true,
    },
    {
      key: 'trip_code',
      label: 'TRIP_CODE',
      sortable: true,
      filterable: true,
    },
    {
      key: 'trip_purpose_type',
      label: 'TRIP_PURPOSE_TYPE',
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
      label: 'CREATED_AT',
      sortable: true,
      filterable: true,
    },
  ];

  actions = [
    { label: '', icon: 'edit', action: (row: any) => this.editRow(row) },
    { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
    {
      label: 'UNARCHIVE',
      icon: '',
      action: (row: any) => this.unarchiveRow(row),
    },
    {
      label: 'DELETE',
      icon: 'delete',
      skipConfirmation: true,
      action: (row: any) => this.deleteRow(row),
    },
  ];

  config = {
    title: 'ARCHIVED_TRIP_PURPOSES',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
  };

  unarchiveRow(row: any) {
    if (!row?.id) return;
    this.tripPurposeService.unarchiveTripPurpose(row.id).subscribe({
      next: () => {
        this.snackbarService.success(
          this.translate.instant('TRIP_PURPOSE_UNARCHIVED')
        );
      },
      error: (error) => {
        this.snackbarService.error(
          error?.error?.message ||
            this.translate.instant('TRIP_PURPOSE_ACTION_ERROR')
        );
      },
    });
  }

  deleteRow(row: any) {
    this.pendingDeleteRow = row;
  }

  cancelDelete() {
    this.pendingDeleteRow = null;
  }

  confirmDelete() {
    const row = this.pendingDeleteRow;
    this.pendingDeleteRow = null;
    if (!row?.id) return;
    this.tripPurposeService.permanentlyDeleteTripPurpose(row.id).subscribe({
      next: () => {
        this.snackbarService.success(
          this.translate.instant('TRIP_PURPOSE_DELETED')
        );
      },
      error: (error) => {
        this.snackbarService.error(
          error?.error?.message ||
            this.translate.instant('TRIP_PURPOSE_ACTION_ERROR')
        );
      },
    });
  }

  editRow(row: any) {
    this.showEditModal = true;
    this.selectedRow = row;
  }

  viewRow(row: any) {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  onEditTripPurpose(updatedTripPurpose: any) {
    this.closeEditModal();
  }

  closeViewModal() {
    this.showViewModal = false;
    this.selectedRow = null;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedRow = null;
  }

  onViewToEdit() {
    this.showViewModal = false;
    this.showEditModal = true;
  }
}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { TripPurposeService, TripPurpose } from '../trip-purpose.service';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { EditTripPurposeComponent } from "../edit-trip-purpose/edit-trip-purpose.component";
import { ViewTripPurposeComponent } from "../view-trip-purpose/view-trip-purpose.component";
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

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
  showEditModal = false;
  showViewModal = false;
  pendingArchiveRow: any = null;
  selectedRow: any = null;
  ActiveTripPurpose: TripPurpose[] = [];
  loading = false;
  private subscription = new Subscription();
  private loadSubscription?: Subscription;
  private searchTerm = '';
  private readonly searchTerm$ = new Subject<string>();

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
    { label: '' , icon: 'edit', action: (row: any) => this.editRow(row)},
    { label: '' , icon: 'view', action: (row: any) => this.viewRow(row)},
    {
      label: 'DELETE',
      icon: 'delete',
      skipConfirmation: true,
      action: (row: any) => this.archiveRow(row),
    },
  ];

  config = {
    title: 'ACTIVE_TRIP_PURPOSES',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
  };

  constructor(
    private tripPurposeService: TripPurposeService,
    private snackbarService: SnackbarService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadTripPurposes();
    this.subscription.add(
      this.tripPurposeService.changes$.subscribe(() => this.loadTripPurposes()),
    );
    this.subscription.add(
      this.searchTerm$
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe((term) => {
          this.searchTerm = term;
          this.loadTripPurposes();
        }),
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
          this.ActiveTripPurpose = response.data || [];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading trip purposes:', error);
          this.ActiveTripPurpose = [];
          this.loading = false;
          this.snackbarService.error(
            error?.error?.message ||
              this.translate.instant('TRIP_PURPOSE_LOAD_ERROR')
          );
        }
      });
  }

  onFilterChange(filters: { search?: string }): void {
    this.searchTerm$.next(filters.search ?? '');
  }

  archiveRow(row: any) {
    this.pendingArchiveRow = row;
  }

  cancelArchive() {
    this.pendingArchiveRow = null;
  }

  confirmArchive() {
    const row = this.pendingArchiveRow;
    this.pendingArchiveRow = null;
    if (!row?.id) return;
    this.tripPurposeService.archiveTripPurpose(row.id).subscribe({
      next: () => {
        this.snackbarService.success(
          this.translate.instant('TRIP_PURPOSE_ARCHIVED')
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

  viewRow(row: any) {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  editRow(row: any) {
    this.selectedRow = row;
    this.showEditModal = true;
  }

  onEditTripPurpose(updatedTripPurpose: any) {
    this.loadTripPurposes();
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
